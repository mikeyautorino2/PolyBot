const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture, time } = require("@nomicfoundation/hardhat-network-helpers");

describe("PolybotCore - Integration Tests", function () {
  async function deployPolybotCoreFixture() {
    const [owner, user1, user2, user3] = await ethers.getSigners();
    const PolybotCore = await ethers.getContractFactory("PolybotCore");
    const polybotCore = await PolybotCore.deploy();
    return { polybotCore, owner, user1, user2, user3 };
  }

  describe("Complete Bot Lifecycle", function () {
    it("Should handle complete bot lifecycle from creation to management", async function () {
      const { polybotCore, user1, owner } = await loadFixture(deployPolybotCoreFixture);

      // Phase 1: Bot Creation
      const botName = "LifecycleBot";
      const initialConfig = 12345;

      const createTx = await polybotCore.connect(user1).createBot(botName, initialConfig);
      const createReceipt = await createTx.wait();

      // Verify creation
      expect(await polybotCore.totalBots()).to.equal(1);
      expect(await polybotCore.getUserBotCount(user1.address)).to.equal(1);

      const botInfo1 = await polybotCore.getBotInfo(0);
      expect(botInfo1.name).to.equal(botName);
      expect(botInfo1.creator).to.equal(user1.address);
      expect(botInfo1.isActive).to.equal(true);
      expect(botInfo1.configHash).to.equal(initialConfig);

      // Phase 2: Configuration Updates
      const newConfig = 67890;
      await polybotCore.connect(user1).updateBotConfig(0, newConfig);

      const botInfo2 = await polybotCore.getBotInfo(0);
      expect(botInfo2.configHash).to.equal(newConfig);
      expect(botInfo2.name).to.equal(botName); // Should remain unchanged

      // Phase 3: Status Management
      await polybotCore.connect(user1).toggleBotStatus(0);
      const botInfo3 = await polybotCore.getBotInfo(0);
      expect(botInfo3.isActive).to.equal(false);

      await polybotCore.connect(user1).setBotStatus(0, true);
      const botInfo4 = await polybotCore.getBotInfo(0);
      expect(botInfo4.isActive).to.equal(true);

      // Phase 4: Owner Override
      const ownerConfig = 99999;
      await polybotCore.connect(owner).updateBotConfig(0, ownerConfig);

      const botInfo5 = await polybotCore.getBotInfo(0);
      expect(botInfo5.configHash).to.equal(ownerConfig);

      // Verify final state integrity
      expect(botInfo5.name).to.equal(botName);
      expect(botInfo5.creator).to.equal(user1.address);
      expect(botInfo5.isActive).to.equal(true);
    });

    it("Should handle multi-user bot ecosystem", async function () {
      const { polybotCore, user1, user2, user3 } = await loadFixture(deployPolybotCoreFixture);

      // User1 creates 3 bots
      await polybotCore.connect(user1).createBot("User1Bot1", 111);
      await polybotCore.connect(user1).createBot("User1Bot2", 222);
      await polybotCore.connect(user1).createBot("User1Bot3", 333);

      // User2 creates 2 bots
      await polybotCore.connect(user2).createBot("User2Bot1", 444);
      await polybotCore.connect(user2).createBot("User2Bot2", 555);

      // User3 creates 1 bot
      await polybotCore.connect(user3).createBot("User3Bot1", 666);

      // Verify totals
      expect(await polybotCore.totalBots()).to.equal(6);
      expect(await polybotCore.getUserBotCount(user1.address)).to.equal(3);
      expect(await polybotCore.getUserBotCount(user2.address)).to.equal(2);
      expect(await polybotCore.getUserBotCount(user3.address)).to.equal(1);

      // Verify bot ownership
      const user1Bots = await polybotCore.getUserBots(user1.address);
      const user2Bots = await polybotCore.getUserBots(user2.address);
      const user3Bots = await polybotCore.getUserBots(user3.address);

      expect(user1Bots).to.deep.equal([0, 1, 2]);
      expect(user2Bots).to.deep.equal([3, 4]);
      expect(user3Bots).to.deep.equal([5]);

      // Cross-user operations should fail
      await expect(
        polybotCore.connect(user2).updateBotConfig(0, 999) // User1's bot
      ).to.be.revertedWithCustomError(polybotCore, "UnauthorizedAccess");

      // User can only manage their own bots
      await polybotCore.connect(user2).updateBotConfig(3, 777);
      const user2Bot1 = await polybotCore.getBotInfo(3);
      expect(user2Bot1.configHash).to.equal(777);
    });
  });

  describe("Pausable Integration", function () {
    it("Should handle pause/unpause scenarios across all operations", async function () {
      const { polybotCore, owner, user1 } = await loadFixture(deployPolybotCoreFixture);

      // Create initial bot
      await polybotCore.connect(user1).createBot("TestBot", 12345);

      // Pause contract
      await polybotCore.connect(owner).pause();

      // All user operations should fail when paused
      await expect(
        polybotCore.connect(user1).createBot("PausedBot", 999)
      ).to.be.revertedWithCustomError(polybotCore, "EnforcedPause");

      await expect(
        polybotCore.connect(user1).updateBotConfig(0, 999)
      ).to.be.revertedWithCustomError(polybotCore, "EnforcedPause");

      await expect(
        polybotCore.connect(user1).toggleBotStatus(0)
      ).to.be.revertedWithCustomError(polybotCore, "EnforcedPause");

      await expect(
        polybotCore.connect(user1).setBotStatus(0, false)
      ).to.be.revertedWithCustomError(polybotCore, "EnforcedPause");

      // View functions should still work when paused
      const botInfo = await polybotCore.getBotInfo(0);
      expect(botInfo.name).to.equal("TestBot");

      const userBots = await polybotCore.getUserBots(user1.address);
      expect(userBots.length).to.equal(1);

      // Unpause and verify operations work again
      await polybotCore.connect(owner).unpause();

      await expect(
        polybotCore.connect(user1).createBot("UnpausedBot", 555)
      ).to.not.be.reverted;

      await expect(
        polybotCore.connect(user1).updateBotConfig(0, 777)
      ).to.not.be.reverted;

      expect(await polybotCore.totalBots()).to.equal(2);
    });
  });

  describe("Emergency Scenarios", function () {
    it("Should handle emergency withdrawal with active bots", async function () {
      const { polybotCore, owner, user1 } = await loadFixture(deployPolybotCoreFixture);

      // Create some bots first
      await polybotCore.connect(user1).createBot("Bot1", 111);
      await polybotCore.connect(user1).createBot("Bot2", 222);

      // Send ETH to contract
      await owner.sendTransaction({
        to: await polybotCore.getAddress(),
        value: ethers.parseEther("2.0")
      });

      // Emergency withdrawal should work even with active bots
      const ownerBalanceBefore = await ethers.provider.getBalance(owner.address);
      await polybotCore.connect(owner).emergencyWithdraw();
      const ownerBalanceAfter = await ethers.provider.getBalance(owner.address);

      // Contract should be empty
      const contractBalance = await ethers.provider.getBalance(await polybotCore.getAddress());
      expect(contractBalance).to.equal(0);

      // Bots should still be accessible after emergency withdrawal
      const bot1 = await polybotCore.getBotInfo(0);
      const bot2 = await polybotCore.getBotInfo(1);
      expect(bot1.name).to.equal("Bot1");
      expect(bot2.name).to.equal("Bot2");

      // Regular operations should still work
      await polybotCore.connect(user1).createBot("PostEmergencyBot", 999);
      expect(await polybotCore.totalBots()).to.equal(3);
    });

    it("Should handle ownership transfer scenarios", async function () {
      const { polybotCore, owner, user1, user2 } = await loadFixture(deployPolybotCoreFixture);

      // Create bot as user
      await polybotCore.connect(user1).createBot("TestBot", 12345);

      // Original owner can manage any bot
      await polybotCore.connect(owner).updateBotConfig(0, 99999);

      // Transfer ownership
      await polybotCore.connect(owner).transferOwnership(user2.address);

      // Old owner should no longer have special privileges
      await expect(
        polybotCore.connect(owner).updateBotConfig(0, 88888)
      ).to.be.revertedWithCustomError(polybotCore, "UnauthorizedAccess");

      // New owner should have special privileges
      await polybotCore.connect(user2).updateBotConfig(0, 77777);

      const botInfo = await polybotCore.getBotInfo(0);
      expect(botInfo.configHash).to.equal(77777);
    });
  });

  describe("Performance and Scale Tests", function () {
    it("Should maintain performance with many bots", async function () {
      const { polybotCore, user1 } = await loadFixture(deployPolybotCoreFixture);

      const botCount = 50;
      const gasUsages = [];

      // Create many bots and track gas usage
      for (let i = 0; i < botCount; i++) {
        const tx = await polybotCore.connect(user1).createBot(`Bot${i}`, i);
        const receipt = await tx.wait();
        gasUsages.push(receipt.gasUsed);
      }

      // Gas usage should remain relatively consistent
      const avgGas = gasUsages.reduce((a, b) => a + b, 0n) / BigInt(botCount);
      const maxDeviation = avgGas / 10n; // 10% deviation allowed

      gasUsages.forEach(gasUsed => {
        expect(gasUsed).to.be.closeTo(avgGas, maxDeviation);
      });

      // View operations should remain efficient
      const startTime = Date.now();
      const userBots = await polybotCore.getUserBots(user1.address);
      const endTime = Date.now();

      expect(userBots.length).to.equal(botCount);
      expect(endTime - startTime).to.be.lessThan(1000); // Should complete in under 1 second

      // Random access should be efficient
      const randomBotId = Math.floor(Math.random() * botCount);
      const botInfo = await polybotCore.getBotInfo(randomBotId);
      expect(botInfo.name).to.equal(`Bot${randomBotId}`);
    });
  });

  describe("Time-based Integration Tests", function () {
    it("Should record accurate timestamps", async function () {
      const { polybotCore, user1 } = await loadFixture(deployPolybotCoreFixture);

      const beforeCreate = await time.latest();
      await polybotCore.connect(user1).createBot("TimestampBot", 12345);
      const afterCreate = await time.latest();

      const botInfo = await polybotCore.getBotInfo(0);
      expect(botInfo.createdAt).to.be.at.least(beforeCreate);
      expect(botInfo.createdAt).to.be.at.most(afterCreate);

      // Advance time and verify operations still work
      await time.increase(3600); // 1 hour

      await polybotCore.connect(user1).updateBotConfig(0, 67890);
      const updatedBotInfo = await polybotCore.getBotInfo(0);
      expect(updatedBotInfo.createdAt).to.equal(botInfo.createdAt); // Should not change
    });
  });

  describe("State Consistency Tests", function () {
    it("Should maintain consistent state across complex operations", async function () {
      const { polybotCore, owner, user1, user2 } = await loadFixture(deployPolybotCoreFixture);

      // Create bots
      await polybotCore.connect(user1).createBot("Bot1", 111);
      await polybotCore.connect(user2).createBot("Bot2", 222);
      await polybotCore.connect(user1).createBot("Bot3", 333);

      // Perform various operations
      await polybotCore.connect(user1).toggleBotStatus(0);
      await polybotCore.connect(owner).updateBotConfig(1, 999);
      await polybotCore.connect(user1).setBotStatus(2, false);

      // Verify state consistency
      const totalBots = await polybotCore.totalBots();
      const user1Count = await polybotCore.getUserBotCount(user1.address);
      const user2Count = await polybotCore.getUserBotCount(user2.address);

      expect(totalBots).to.equal(3);
      expect(user1Count).to.equal(2);
      expect(user2Count).to.equal(1);

      // Check individual bot states
      const bot1 = await polybotCore.getBotInfo(0);
      const bot2 = await polybotCore.getBotInfo(1);
      const bot3 = await polybotCore.getBotInfo(2);

      expect(bot1.creator).to.equal(user1.address);
      expect(bot1.isActive).to.equal(false);
      expect(bot1.configHash).to.equal(111);

      expect(bot2.creator).to.equal(user2.address);
      expect(bot2.isActive).to.equal(true);
      expect(bot2.configHash).to.equal(999);

      expect(bot3.creator).to.equal(user1.address);
      expect(bot3.isActive).to.equal(false);
      expect(bot3.configHash).to.equal(333);

      // User bot arrays should be correct
      const user1Bots = await polybotCore.getUserBots(user1.address);
      const user2Bots = await polybotCore.getUserBots(user2.address);

      expect(user1Bots).to.deep.equal([0, 2]);
      expect(user2Bots).to.deep.equal([1]);
    });
  });
});