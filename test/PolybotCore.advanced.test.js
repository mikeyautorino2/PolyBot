const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-network-helpers");

describe("PolybotCore - Advanced Tests", function () {
  async function deployPolybotCoreFixture() {
    const [owner, user1, user2, user3] = await ethers.getSigners();
    const PolybotCore = await ethers.getContractFactory("PolybotCore");
    const polybotCore = await PolybotCore.deploy();
    return { polybotCore, owner, user1, user2, user3 };
  }

  describe("Edge Cases", function () {
    it("Should handle maximum length bot name", async function () {
      const { polybotCore, user1 } = await loadFixture(deployPolybotCoreFixture);
      const maxLengthName = "a".repeat(50);

      await expect(
        polybotCore.connect(user1).createBot(maxLengthName, 12345)
      ).to.not.be.reverted;

      const botInfo = await polybotCore.getBotInfo(0);
      expect(botInfo.name).to.equal(maxLengthName);
    });

    it("Should handle zero config hash", async function () {
      const { polybotCore, user1 } = await loadFixture(deployPolybotCoreFixture);

      await expect(
        polybotCore.connect(user1).createBot("TestBot", 0)
      ).to.not.be.reverted;

      const botInfo = await polybotCore.getBotInfo(0);
      expect(botInfo.configHash).to.equal(0);
    });

    it("Should handle maximum uint256 config hash", async function () {
      const { polybotCore, user1 } = await loadFixture(deployPolybotCoreFixture);
      const maxUint256 = ethers.MaxUint256;

      await expect(
        polybotCore.connect(user1).createBot("TestBot", maxUint256)
      ).to.not.be.reverted;

      const botInfo = await polybotCore.getBotInfo(0);
      expect(botInfo.configHash).to.equal(maxUint256);
    });

    it("Should revert when accessing non-existent bot", async function () {
      const { polybotCore } = await loadFixture(deployPolybotCoreFixture);

      await expect(
        polybotCore.getBotInfo(999)
      ).to.be.revertedWithCustomError(polybotCore, "BotNotFound");
    });

    it("Should handle setBotStatus with same status gracefully", async function () {
      const { polybotCore, user1 } = await loadFixture(deployPolybotCoreFixture);

      await polybotCore.connect(user1).createBot("TestBot", 12345);

      await expect(
        polybotCore.connect(user1).setBotStatus(0, true)
      ).to.be.revertedWithCustomError(polybotCore, "BotAlreadyInState");
    });
  });

  describe("Gas Usage Analysis", function () {
    it("Should track gas usage for bot creation", async function () {
      const { polybotCore, user1 } = await loadFixture(deployPolybotCoreFixture);

      const tx = await polybotCore.connect(user1).createBot("TestBot", 12345);
      const receipt = await tx.wait();

      console.log(`Gas used for createBot: ${receipt.gasUsed.toString()}`);
      expect(receipt.gasUsed).to.be.lessThan(250000); // Reasonable gas limit
    });

    it("Should compare gas usage: toggle vs setBotStatus", async function () {
      const { polybotCore, user1 } = await loadFixture(deployPolybotCoreFixture);

      await polybotCore.connect(user1).createBot("TestBot", 12345);

      const toggleTx = await polybotCore.connect(user1).toggleBotStatus(0);
      const toggleReceipt = await toggleTx.wait();

      await polybotCore.connect(user1).toggleBotStatus(0); // Reset

      const setTx = await polybotCore.connect(user1).setBotStatus(0, false);
      const setReceipt = await setTx.wait();

      console.log(`Gas used for toggleBotStatus: ${toggleReceipt.gasUsed.toString()}`);
      console.log(`Gas used for setBotStatus: ${setReceipt.gasUsed.toString()}`);

      // Both should be reasonable
      expect(toggleReceipt.gasUsed).to.be.lessThan(50000);
      expect(setReceipt.gasUsed).to.be.lessThan(50000);
    });
  });

  describe("Stress Tests", function () {
    it("Should handle creating multiple bots per user", async function () {
      const { polybotCore, user1 } = await loadFixture(deployPolybotCoreFixture);

      const botCount = 10;
      for (let i = 0; i < botCount; i++) {
        await polybotCore.connect(user1).createBot(`Bot${i}`, i);
      }

      expect(await polybotCore.totalBots()).to.equal(botCount);
      expect(await polybotCore.getUserBotCount(user1.address)).to.equal(botCount);

      const userBots = await polybotCore.getUserBots(user1.address);
      expect(userBots.length).to.equal(botCount);

      // Check all bot IDs are sequential
      for (let i = 0; i < botCount; i++) {
        expect(userBots[i]).to.equal(i);
      }
    });

    it("Should handle multiple users creating bots simultaneously", async function () {
      const { polybotCore, user1, user2, user3 } = await loadFixture(deployPolybotCoreFixture);

      // Each user creates multiple bots
      const promises = [];
      promises.push(polybotCore.connect(user1).createBot("User1Bot1", 111));
      promises.push(polybotCore.connect(user2).createBot("User2Bot1", 222));
      promises.push(polybotCore.connect(user3).createBot("User3Bot1", 333));
      promises.push(polybotCore.connect(user1).createBot("User1Bot2", 444));
      promises.push(polybotCore.connect(user2).createBot("User2Bot2", 555));

      await Promise.all(promises);

      expect(await polybotCore.totalBots()).to.equal(5);
      expect(await polybotCore.getUserBotCount(user1.address)).to.equal(2);
      expect(await polybotCore.getUserBotCount(user2.address)).to.equal(2);
      expect(await polybotCore.getUserBotCount(user3.address)).to.equal(1);
    });
  });

  describe("Security Tests", function () {
    it("Should prevent unauthorized bot management", async function () {
      const { polybotCore, user1, user2 } = await loadFixture(deployPolybotCoreFixture);

      await polybotCore.connect(user1).createBot("TestBot", 12345);

      // Test all management functions with unauthorized user
      await expect(
        polybotCore.connect(user2).updateBotConfig(0, 99999)
      ).to.be.revertedWithCustomError(polybotCore, "UnauthorizedAccess");

      await expect(
        polybotCore.connect(user2).toggleBotStatus(0)
      ).to.be.revertedWithCustomError(polybotCore, "UnauthorizedAccess");

      await expect(
        polybotCore.connect(user2).setBotStatus(0, false)
      ).to.be.revertedWithCustomError(polybotCore, "UnauthorizedAccess");
    });

    it("Should maintain data integrity after operations", async function () {
      const { polybotCore, user1, owner } = await loadFixture(deployPolybotCoreFixture);

      const originalName = "TestBot";
      const originalConfig = 12345;

      await polybotCore.connect(user1).createBot(originalName, originalConfig);

      // Verify initial state
      let botInfo = await polybotCore.getBotInfo(0);
      expect(botInfo.name).to.equal(originalName);
      expect(botInfo.creator).to.equal(user1.address);
      expect(botInfo.isActive).to.equal(true);
      expect(botInfo.configHash).to.equal(originalConfig);

      // Update config
      const newConfig = 67890;
      await polybotCore.connect(user1).updateBotConfig(0, newConfig);

      botInfo = await polybotCore.getBotInfo(0);
      expect(botInfo.name).to.equal(originalName); // Should not change
      expect(botInfo.creator).to.equal(user1.address); // Should not change
      expect(botInfo.configHash).to.equal(newConfig); // Should change

      // Toggle status
      await polybotCore.connect(user1).toggleBotStatus(0);

      botInfo = await polybotCore.getBotInfo(0);
      expect(botInfo.name).to.equal(originalName); // Should not change
      expect(botInfo.creator).to.equal(user1.address); // Should not change
      expect(botInfo.isActive).to.equal(false); // Should change
    });

    it("Should handle emergency scenarios", async function () {
      const { polybotCore, owner, user1 } = await loadFixture(deployPolybotCoreFixture);

      // Send some ETH to contract for emergency withdrawal test
      await owner.sendTransaction({
        to: await polybotCore.getAddress(),
        value: ethers.parseEther("1.0")
      });

      const contractBalance = await ethers.provider.getBalance(await polybotCore.getAddress());
      expect(contractBalance).to.equal(ethers.parseEther("1.0"));

      const ownerBalanceBefore = await ethers.provider.getBalance(owner.address);

      // Emergency withdrawal
      const tx = await polybotCore.connect(owner).emergencyWithdraw();
      const receipt = await tx.wait();

      const ownerBalanceAfter = await ethers.provider.getBalance(owner.address);
      const contractBalanceAfter = await ethers.provider.getBalance(await polybotCore.getAddress());

      expect(contractBalanceAfter).to.equal(0);
      // Account for gas costs
      expect(ownerBalanceAfter).to.be.closeTo(
        ownerBalanceBefore + ethers.parseEther("1.0"),
        ethers.parseEther("0.01")
      );
    });
  });

  describe("Event Emission Tests", function () {
    it("Should emit correct events with proper parameters", async function () {
      const { polybotCore, user1 } = await loadFixture(deployPolybotCoreFixture);

      // Test BotCreated event
      await expect(polybotCore.connect(user1).createBot("TestBot", 12345))
        .to.emit(polybotCore, "BotCreated")
        .withArgs(0, user1.address, "TestBot", await ethers.provider.getBlock('latest').then(b => b.timestamp + 1));

      // Test BotUpdated event
      await expect(polybotCore.connect(user1).updateBotConfig(0, 67890))
        .to.emit(polybotCore, "BotUpdated")
        .withArgs(0, user1.address, 67890, await ethers.provider.getBlock('latest').then(b => b.timestamp + 1));

      // Test BotStatusChanged event
      await expect(polybotCore.connect(user1).toggleBotStatus(0))
        .to.emit(polybotCore, "BotStatusChanged")
        .withArgs(0, user1.address, false, await ethers.provider.getBlock('latest').then(b => b.timestamp + 1));
    });
  });

  describe("View Function Comprehensive Tests", function () {
    it("Should return empty arrays for users with no bots", async function () {
      const { polybotCore, user1 } = await loadFixture(deployPolybotCoreFixture);

      const userBots = await polybotCore.getUserBots(user1.address);
      expect(userBots.length).to.equal(0);
      expect(await polybotCore.getUserBotCount(user1.address)).to.equal(0);
    });

    it("Should maintain correct bot counter across operations", async function () {
      const { polybotCore, user1, user2 } = await loadFixture(deployPolybotCoreFixture);

      expect(await polybotCore.totalBots()).to.equal(0);

      await polybotCore.connect(user1).createBot("Bot1", 111);
      expect(await polybotCore.totalBots()).to.equal(1);

      await polybotCore.connect(user2).createBot("Bot2", 222);
      expect(await polybotCore.totalBots()).to.equal(2);

      await polybotCore.connect(user1).createBot("Bot3", 333);
      expect(await polybotCore.totalBots()).to.equal(3);

      // Status changes should not affect total count
      await polybotCore.connect(user1).toggleBotStatus(0);
      expect(await polybotCore.totalBots()).to.equal(3);
    });
  });
});