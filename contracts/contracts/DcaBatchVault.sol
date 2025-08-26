// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

import "@fhevm/solidity/lib/FHE.sol";
import { SepoliaConfig } from "@fhevm/solidity/config/ZamaConfig.sol";

interface IUniswapV2Router02 {
    function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts);
    function swapExactTokensForTokens(
        uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline
    ) external returns (uint[] memory amounts);
}

contract DcaBatchVault is SepoliaConfig, ReentrancyGuard {
    uint256 public constant MIN_BATCH = 10;        // k-anonymity target
    uint256 public constant MAX_DELAY = 300;       // seconds fallback
    uint256 public constant DEADLINE_SECONDS = 600;
    uint256 public constant SLIPPAGE_BPS = 50;     // 0.50%
    uint256 public constant SCALE = 1e12;          // for fixed-point in enc math

    address public immutable USDC;
    address public immutable WETH;
    IUniswapV2Router02 public immutable router;

    struct Intent {
        address user;
        euint128 amountUSDC;
    }

    Intent[] private _pending;
    euint128  private _sumEnc;
    uint256   private _firstIntentTs;
    bool      private _decryptPending;
    uint256   private _lastReqId;

    mapping(address => euint128) private _encWeth;

    event Funded(address indexed user, uint256 amountUSDC);
    event IntentAdded(address indexed user);
    event BatchRequested(uint256 requestId);
    event BatchSwapped(uint256 amountInUSDC, uint256 amountOutWETH);
    event Withdrawn(address indexed user, uint256 amountWETH);
    event ClaimableUpdated(address indexed user);

    constructor(address _usdc, address _weth, address _router) {
        USDC = _usdc;
        WETH = _weth;
        router = IUniswapV2Router02(_router);
        _sumEnc = FHE.asEuint128(0);
        FHE.allowThis(_sumEnc);
    }

    function depositUSDC(uint256 amount) external nonReentrant {
        require(amount > 0, "amount=0");
        IERC20(USDC).transferFrom(msg.sender, address(this), amount);
        emit Funded(msg.sender, amount);
    }

    function submitIntent(externalEuint128 encAmount, bytes calldata inputProof) external nonReentrant {
        euint128 amount = FHE.fromExternal(encAmount, inputProof);
        FHE.allowThis(amount);

        _pending.push(Intent({ user: msg.sender, amountUSDC: amount }));
        _sumEnc = FHE.add(_sumEnc, amount);
        FHE.allowThis(_sumEnc);

        if (_firstIntentTs == 0) _firstIntentTs = block.timestamp;
        emit IntentAdded(msg.sender);

        if (_pending.length >= MIN_BATCH) {
            _requestBatchDecryption();
        }
    }

    // Test function for development - bypasses FHE encryption
    function submitIntentTest(uint256 amountUSDC) external nonReentrant {
        require(amountUSDC > 0, "amount=0");
        
        euint128 amount = FHE.asEuint128(uint128(amountUSDC));
        FHE.allowThis(amount);

        _pending.push(Intent({ user: msg.sender, amountUSDC: amount }));
        _sumEnc = FHE.add(_sumEnc, amount);
        FHE.allowThis(_sumEnc);

        if (_firstIntentTs == 0) _firstIntentTs = block.timestamp;
        emit IntentAdded(msg.sender);

        if (_pending.length >= MIN_BATCH) {
            _requestBatchDecryption();
        }
    }

    function tryProcessBatch() external {
        if (_pending.length == 0 || _decryptPending) return;
        if (_pending.length >= MIN_BATCH || block.timestamp >= _firstIntentTs + MAX_DELAY) {
            _requestBatchDecryption();
        }
    }

    function _requestBatchDecryption() internal {
        _decryptPending = true;
        bytes32[] memory cts = new bytes32[](1);
        cts[0] = FHE.toBytes32(_sumEnc);
        _lastReqId = FHE.requestDecryption(cts, this.onDecryptedSum.selector);
        emit BatchRequested(_lastReqId);
    }

    function onDecryptedSum(
        uint256 requestId,
        uint128 sumUSDC,
        bytes[] memory signatures
    ) external nonReentrant returns (bool) {
        require(_decryptPending, "no pending decrypt");
        require(requestId == _lastReqId, "bad reqId");
        FHE.checkSignatures(requestId, signatures);

        _decryptPending = false;

        if (sumUSDC == 0 || _pending.length == 0) {
            delete _pending;
            _sumEnc = FHE.asEuint128(0);
            FHE.allowThis(_sumEnc);
            _firstIntentTs = 0;
            return true;
        }

        require(IERC20(USDC).balanceOf(address(this)) >= sumUSDC, "insufficient USDC funding");
        IERC20(USDC).approve(address(router), sumUSDC);

        address[] memory path = new address[](2);
        path[0] = USDC;
        path[1] = WETH;

        uint[] memory quote = router.getAmountsOut(sumUSDC, path);
        uint amountOutMin = (quote[1] * (10_000 - SLIPPAGE_BPS)) / 10_000;

        uint[] memory amounts = router.swapExactTokensForTokens(
            sumUSDC, amountOutMin, path, address(this), block.timestamp + DEADLINE_SECONDS
        );
        uint256 wethOut = amounts[1];
        emit BatchSwapped(sumUSDC, wethOut);

        for (uint256 i = 0; i < _pending.length; i++) {
            address u = _pending[i].user;
            euint128 encAmt = _pending[i].amountUSDC;

            euint128 numer = FHE.mul(encAmt, uint128(wethOut * SCALE));
            euint128 encShare = FHE.div(numer, sumUSDC);

            if (!FHE.isInitialized(_encWeth[u])) {
                _encWeth[u] = FHE.asEuint128(0);
                FHE.allowThis(_encWeth[u]);
            }
            _encWeth[u] = FHE.add(_encWeth[u], encShare);
            FHE.allow(_encWeth[u], u);
            emit ClaimableUpdated(u);
        }

        delete _pending;
        _sumEnc = FHE.asEuint128(0);
        FHE.allowThis(_sumEnc);
        _firstIntentTs = 0;

        return true;
    }

    function encWethBalanceOf(address user) external view returns (euint128) {
        return _encWeth[user];
    }

    function withdrawWETH(uint256 amountWeth) external nonReentrant {
        require(amountWeth > 0, "amount=0");

        euint128 bal = _encWeth[msg.sender];
        euint128 amountEnc = FHE.asEuint128(uint128(amountWeth * SCALE));
        euint128 tmp = FHE.sub(bal, amountEnc);
        ebool underflow = FHE.gt(amountEnc, bal);
        _encWeth[msg.sender] = FHE.select(underflow, bal, tmp);
        FHE.allowThis(_encWeth[msg.sender]);
        FHE.allow(_encWeth[msg.sender], msg.sender);

        IERC20(WETH).transfer(msg.sender, amountWeth);
        emit Withdrawn(msg.sender, amountWeth);
    }

    function pendingCount() external view returns (uint256) { return _pending.length; }
    function firstIntentTimestamp() external view returns (uint256) { return _firstIntentTs; }
    function usdcBalance() external view returns (uint256) { return IERC20(USDC).balanceOf(address(this)); }
}
