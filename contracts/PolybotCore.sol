// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract PolybotCore is Ownable, Pausable, ReentrancyGuard {
    uint256 public constant VERSION = 1;

    struct BotConfig {
        string name;
        address creator;
        uint256 createdAt;
        bool isActive;
        uint256 configHash;
    }

    mapping(uint256 => BotConfig) public bots;
    mapping(address => uint256[]) public userBots;

    uint256 private _botIdCounter;
    uint256 public totalBots;

    event BotCreated(
        uint256 indexed botId,
        address indexed creator,
        string name,
        uint256 timestamp
    );

    event BotUpdated(
        uint256 indexed botId,
        address indexed updater,
        uint256 newConfigHash,
        uint256 timestamp
    );

    event BotStatusChanged(
        uint256 indexed botId,
        address indexed changer,
        bool isActive,
        uint256 timestamp
    );

    error BotNotFound(uint256 botId);
    error UnauthorizedAccess(address caller, uint256 botId);
    error InvalidBotName(string name);
    error BotAlreadyInState(uint256 botId, bool currentState);

    modifier onlyBotCreator(uint256 botId) {
        if (bots[botId].creator == address(0)) {
            revert BotNotFound(botId);
        }
        if (bots[botId].creator != msg.sender && owner() != msg.sender) {
            revert UnauthorizedAccess(msg.sender, botId);
        }
        _;
    }

    modifier validBotName(string memory name) {
        bytes memory nameBytes = bytes(name);
        if (nameBytes.length == 0 || nameBytes.length > 50) {
            revert InvalidBotName(name);
        }
        _;
    }

    constructor() Ownable(msg.sender) {}

    function createBot(
        string memory name,
        uint256 configHash
    ) external whenNotPaused validBotName(name) returns (uint256) {
        uint256 botId = _botIdCounter++;

        bots[botId] = BotConfig({
            name: name,
            creator: msg.sender,
            createdAt: block.timestamp,
            isActive: true,
            configHash: configHash
        });

        userBots[msg.sender].push(botId);
        totalBots++;

        emit BotCreated(botId, msg.sender, name, block.timestamp);

        return botId;
    }

    function updateBotConfig(
        uint256 botId,
        uint256 newConfigHash
    ) external whenNotPaused onlyBotCreator(botId) {
        bots[botId].configHash = newConfigHash;

        emit BotUpdated(botId, msg.sender, newConfigHash, block.timestamp);
    }

    function toggleBotStatus(
        uint256 botId
    ) external whenNotPaused onlyBotCreator(botId) {
        bool currentStatus = bots[botId].isActive;
        bots[botId].isActive = !currentStatus;

        emit BotStatusChanged(botId, msg.sender, !currentStatus, block.timestamp);
    }

    function setBotStatus(
        uint256 botId,
        bool isActive
    ) external whenNotPaused onlyBotCreator(botId) {
        if (bots[botId].isActive == isActive) {
            revert BotAlreadyInState(botId, isActive);
        }

        bots[botId].isActive = isActive;

        emit BotStatusChanged(botId, msg.sender, isActive, block.timestamp);
    }

    function getBotInfo(uint256 botId) external view returns (BotConfig memory) {
        if (bots[botId].creator == address(0)) {
            revert BotNotFound(botId);
        }
        return bots[botId];
    }

    function getUserBots(address user) external view returns (uint256[] memory) {
        return userBots[user];
    }

    function getUserBotCount(address user) external view returns (uint256) {
        return userBots[user].length;
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    function emergencyWithdraw() external onlyOwner nonReentrant {
        uint256 balance = address(this).balance;
        if (balance > 0) {
            (bool success, ) = payable(owner()).call{value: balance}("");
            require(success, "Emergency withdrawal failed");
        }
    }

    receive() external payable {}
}