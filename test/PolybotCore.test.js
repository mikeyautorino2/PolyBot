const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("PolybotCore", function () {
  let polybotCore;
  let owner;
  let user1;
  let user2;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    const PolybotCore = await ethers.getContractFactory("PolybotCore");
    polybotCore 
    = await PolybotCore.deploy();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await polybotCore.owner()).to.equal(owner.address);
    });

    it("Should initialize with zero total bots", async function () {
      expect(await polybotCore.totalBots()).to.equal(0);
    });

    it("Should have correct version", async function () {
      expect(await polybotCore.VERSION()).to.equal(1);
    });
  });

  describe("Bot Creation", function () {
    it("Should create a bot with correct details", async function () {
      const botName = "TestBot";
      const configHash = 12345;

      await expect(
        polybotCore.connect(user1).createBot(botName, configHash)
      ).to.emit(polybotCore, "BotCreated")
        .withArgs(0, user1.address, botName, await ethers.provider.getBlock('latest').then(b => b.timestamp + 1));

      // Check bot details
      const botInfo = await polybotCore.getBotInfo(0);
      expect(botInfo.name).to.equal(botName);
      expect(botInfo.creator).to.equal(user1.address);
      expect(botInfo.isActive).to.equal(true);
      expect(botInfo.configHash).to.equal(configHash);

      // Check total bots increased
      expect(await polybotCore.totalBots()).to.equal(1);
    });

    it("Should revert with empty bot name", async function () {
      await expect(
        polybotCore.connect(user1).createBot("", 12345)
      ).to.be.revertedWithCustomError(polybotCore, "InvalidBotName");
    });

    it("Should revert with bot name too long", async function () {
      const longName = "a".repeat(51);
      await expect(
        polybotCore.connect(user1).createBot(longName, 12345)
      ).to.be.revertedWithCustomError(polybotCore, "InvalidBotName");
    });
  });

  describe("Bot Management", function () {
    beforeEach(async function () {
      await polybotCore.connect(user1).createBot("TestBot", 12345);
    });

    it("Should update bot config by creator", async function () {
      const newConfigHash = 67890;

      await expect(
        polybotCore.connect(user1).updateBotConfig(0, newConfigHash)
      ).to.emit(polybotCore, "BotUpdated")
        .withArgs(0, user1.address, newConfigHash, await ethers.provider.getBlock('latest').then(b => b.timestamp + 1));

      const botInfo = await polybotCore.getBotInfo(0);
      expect(botInfo.configHash).to.equal(newConfigHash);
    });

    it("Should toggle bot status", async function () {
      await expect(
        polybotCore.connect(user1).toggleBotStatus(0)
      ).to.emit(polybotCore, "BotStatusChanged")
        .withArgs(0, user1.address, false, await ethers.provider.getBlock('latest').then(b => b.timestamp + 1));

      const botInfo = await polybotCore.getBotInfo(0);
      expect(botInfo.isActive).to.equal(false);
    });

    it("Should revert when non-creator tries to update", async function () {
      await expect(
        polybotCore.connect(user2).updateBotConfig(0, 99999)
      ).to.be.revertedWithCustomError(polybotCore, "UnauthorizedAccess");
    });

    it("Should allow owner to manage any bot", async function () {
      await expect(
        polybotCore.connect(owner).updateBotConfig(0, 99999)
      ).to.not.be.reverted;
    });
  });

  describe("View Functions", function () {
    beforeEach(async function () {
      await polybotCore.connect(user1).createBot("Bot1", 111);
      await polybotCore.connect(user1).createBot("Bot2", 222);
      await polybotCore.connect(user2).createBot("Bot3", 333);
    });

    it("Should return user bots correctly", async function () {
      const user1Bots = await polybotCore.getUserBots(user1.address);
      expect(user1Bots.length).to.equal(2);
      expect(user1Bots[0]).to.equal(0);
      expect(user1Bots[1]).to.equal(1);

      const user2Bots = await polybotCore.getUserBots(user2.address);
      expect(user2Bots.length).to.equal(1);
      expect(user2Bots[0]).to.equal(2);
    });

    it("Should return correct user bot count", async function () {
      expect(await polybotCore.getUserBotCount(user1.address)).to.equal(2);
      expect(await polybotCore.getUserBotCount(user2.address)).to.equal(1);
    });
  });

  describe("Pausable Functionality", function () {
    it("Should allow owner to pause and unpause", async function () {
      await polybotCore.connect(owner).pause();

      await expect(
        polybotCore.connect(user1).createBot("TestBot", 12345)
      ).to.be.revertedWithCustomError(polybotCore, "EnforcedPause");

      await polybotCore.connect(owner).unpause();

      await expect(
        polybotCore.connect(user1).createBot("TestBot", 12345)
      ).to.not.be.reverted;
    });

    it("Should revert when non-owner tries to pause", async function () {
      await expect(
        polybotCore.connect(user1).pause()
      ).to.be.revertedWithCustomError(polybotCore, "OwnableUnauthorizedAccount");
    });
  });
});