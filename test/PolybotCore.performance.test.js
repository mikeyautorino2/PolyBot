const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-network-helpers");

describe("PolybotCore - Performance Tests", function () {
  async function deployPolybotCoreFixture() {
    const [owner, ...users] = await ethers.getSigners();
    const PolybotCore = await ethers.getContractFactory("PolybotCore");
    const polybotCore = await PolybotCore.deploy();
    return { polybotCore, owner, users };
  }

  describe("Gas Optimization Tests", function () {
    it("Should optimize gas for batch bot creation", async function () {
      const { polybotCore, users } = await loadFixture(deployPolybotCoreFixture);

      const batchSize = 10;
      const gasUsages = [];

      for (let i = 0; i < batchSize; i++) {
        const tx = await polybotCore.connect(users[0]).createBot(`BatchBot${i}`, i + 1000);
        const receipt = await tx.wait();
        gasUsages.push(receipt.gasUsed);
      }

      // Gas should remain relatively consistent (first bot has higher gas due to storage init)
      // Skip the first few operations as they may have higher gas costs
      const normalOpsGas = gasUsages.slice(3); // Skip first 3 operations
      const avgNormalGas = normalOpsGas.reduce((sum, gas) => sum + gas, 0n) / BigInt(normalOpsGas.length);
      const maxDeviation = avgNormalGas / 20n; // 5% deviation for normal operations

      normalOpsGas.forEach((gasUsed, index) => {
        expect(gasUsed).to.be.closeTo(avgNormalGas, maxDeviation,
          `Gas usage at index ${index + 3} deviates too much from average`);
      });

      console.log(`Average gas per createBot in batch: ${avgNormalGas.toString()}`);
    });

    it("Should measure gas costs for different operation types", async function () {
      const { polybotCore, users } = await loadFixture(deployPolybotCoreFixture);

      // Create a bot first
      const createTx = await polybotCore.connect(users[0]).createBot("GasTestBot", 12345);
      const createReceipt = await createTx.wait();

      // Update config
      const updateTx = await polybotCore.connect(users[0]).updateBotConfig(0, 67890);
      const updateReceipt = await updateTx.wait();

      // Toggle status
      const toggleTx = await polybotCore.connect(users[0]).toggleBotStatus(0);
      const toggleReceipt = await toggleTx.wait();

      // Set status
      const setTx = await polybotCore.connect(users[0]).setBotStatus(0, true);
      const setReceipt = await setTx.wait();

      console.log(`Gas costs comparison:`);
      console.log(`  createBot: ${createReceipt.gasUsed.toString()}`);
      console.log(`  updateBotConfig: ${updateReceipt.gasUsed.toString()}`);
      console.log(`  toggleBotStatus: ${toggleReceipt.gasUsed.toString()}`);
      console.log(`  setBotStatus: ${setReceipt.gasUsed.toString()}`);

      // Verify reasonable gas limits
      expect(createReceipt.gasUsed).to.be.lessThan(250000);
      expect(updateReceipt.gasUsed).to.be.lessThan(50000);
      expect(toggleReceipt.gasUsed).to.be.lessThan(50000);
      expect(setReceipt.gasUsed).to.be.lessThan(60000); // setBotStatus uses more gas due to extra check
    });

    it("Should handle view functions efficiently", async function () {
      const { polybotCore, users } = await loadFixture(deployPolybotCoreFixture);

      // Create multiple bots
      const botCount = 100;
      for (let i = 0; i < botCount; i++) {
        await polybotCore.connect(users[i % users.length]).createBot(`ViewTestBot${i}`, i);
      }

      const startTime = process.hrtime.bigint();

      // Perform multiple view operations
      await polybotCore.totalBots();
      await polybotCore.getUserBots(users[0].address);
      await polybotCore.getUserBotCount(users[0].address);
      await polybotCore.getBotInfo(0);
      await polybotCore.getBotInfo(50);
      await polybotCore.getBotInfo(99);

      const endTime = process.hrtime.bigint();
      const executionTime = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds

      console.log(`View operations execution time: ${executionTime.toFixed(2)}ms`);
      expect(executionTime).to.be.lessThan(100); // Should be very fast
    });
  });

  describe("Scalability Tests", function () {
    it("Should handle large-scale bot creation", async function () {
      const { polybotCore, users } = await loadFixture(deployPolybotCoreFixture);

      const largeScale = 200;
      const gasUsages = [];
      const executionTimes = [];

      for (let i = 0; i < largeScale; i++) {
        const startTime = process.hrtime.bigint();

        const tx = await polybotCore.connect(users[i % users.length]).createBot(`ScaleBot${i}`, i);
        const receipt = await tx.wait();

        const endTime = process.hrtime.bigint();
        const execTime = Number(endTime - startTime) / 1_000_000;

        gasUsages.push(receipt.gasUsed);
        executionTimes.push(execTime);

        // Log progress every 50 operations
        if ((i + 1) % 50 === 0) {
          console.log(`Created ${i + 1} bots...`);
        }
      }

      expect(await polybotCore.totalBots()).to.equal(largeScale);

      // Analyze gas usage trends
      const firstQuarter = gasUsages.slice(0, Math.floor(largeScale / 4));
      const lastQuarter = gasUsages.slice(-Math.floor(largeScale / 4));

      const avgFirstQuarter = firstQuarter.reduce((sum, gas) => sum + gas, 0n) / BigInt(firstQuarter.length);
      const avgLastQuarter = lastQuarter.reduce((sum, gas) => sum + gas, 0n) / BigInt(lastQuarter.length);

      console.log(`Gas usage - First quarter avg: ${avgFirstQuarter.toString()}`);
      console.log(`Gas usage - Last quarter avg: ${avgLastQuarter.toString()}`);

      // Gas should remain relatively stable (within 20% variation)
      const gasVariation = avgLastQuarter > avgFirstQuarter
        ? (avgLastQuarter - avgFirstQuarter) * 100n / avgFirstQuarter
        : (avgFirstQuarter - avgLastQuarter) * 100n / avgLastQuarter;

      expect(Number(gasVariation)).to.be.lessThan(20, "Gas usage increased by more than 20% at scale");
    });

    it("Should handle concurrent operations", async function () {
      const { polybotCore, users } = await loadFixture(deployPolybotCoreFixture);

      const concurrentOps = 20;
      const promises = [];

      // Create multiple concurrent operations
      for (let i = 0; i < concurrentOps; i++) {
        promises.push(
          polybotCore.connect(users[i % users.length]).createBot(`ConcurrentBot${i}`, i + 5000)
        );
      }

      const startTime = process.hrtime.bigint();
      const results = await Promise.all(promises);
      const endTime = process.hrtime.bigint();

      const totalTime = Number(endTime - startTime) / 1_000_000;
      console.log(`${concurrentOps} concurrent operations completed in: ${totalTime.toFixed(2)}ms`);

      expect(await polybotCore.totalBots()).to.equal(concurrentOps);
      expect(totalTime).to.be.lessThan(5000); // Should complete within 5 seconds
    });
  });

  describe("Memory and State Tests", function () {
    it("Should handle large data structures efficiently", async function () {
      const { polybotCore, users } = await loadFixture(deployPolybotCoreFixture);

      // Create bots with maximum length names and large config hashes
      const heavyDataBots = 50;
      const maxName = "a".repeat(50);
      const maxConfig = ethers.MaxUint256;

      for (let i = 0; i < heavyDataBots; i++) {
        await polybotCore.connect(users[i % users.length]).createBot(maxName, maxConfig);
      }

      // Verify all data is stored correctly
      for (let i = 0; i < heavyDataBots; i++) {
        const botInfo = await polybotCore.getBotInfo(i);
        expect(botInfo.name).to.equal(maxName);
        expect(botInfo.configHash).to.equal(maxConfig);
      }

      expect(await polybotCore.totalBots()).to.equal(heavyDataBots);
    });

    it("Should maintain performance with deep user bot arrays", async function () {
      const { polybotCore, users } = await loadFixture(deployPolybotCoreFixture);

      const singleUserBots = 100;
      const testUser = users[0];

      // Create many bots for a single user
      for (let i = 0; i < singleUserBots; i++) {
        await polybotCore.connect(testUser).createBot(`DeepArrayBot${i}`, i);
      }

      const startTime = process.hrtime.bigint();

      // Test operations on user with deep bot array
      const userBots = await polybotCore.getUserBots(testUser.address);
      const userBotCount = await polybotCore.getUserBotCount(testUser.address);

      const endTime = process.hrtime.bigint();
      const queryTime = Number(endTime - startTime) / 1_000_000;

      expect(userBots.length).to.equal(singleUserBots);
      expect(userBotCount).to.equal(singleUserBots);
      expect(queryTime).to.be.lessThan(50); // Should be fast even with large arrays

      console.log(`Query time for ${singleUserBots} user bots: ${queryTime.toFixed(2)}ms`);

      // Verify array order is preserved
      for (let i = 0; i < singleUserBots; i++) {
        expect(userBots[i]).to.equal(i);
      }
    });
  });

  describe("Edge Case Performance", function () {
    it("Should handle rapid state changes efficiently", async function () {
      const { polybotCore, users } = await loadFixture(deployPolybotCoreFixture);

      await polybotCore.connect(users[0]).createBot("RapidStateBot", 12345);

      const stateChanges = 100;
      const startTime = process.hrtime.bigint();

      // Rapid toggle operations
      for (let i = 0; i < stateChanges; i++) {
        await polybotCore.connect(users[0]).toggleBotStatus(0);
      }

      const endTime = process.hrtime.bigint();
      const totalTime = Number(endTime - startTime) / 1_000_000;

      console.log(`${stateChanges} rapid state changes completed in: ${totalTime.toFixed(2)}ms`);

      // Should complete within reasonable time
      expect(totalTime).to.be.lessThan(10000); // 10 seconds max

      // Final state should be as expected (even number of toggles = original state)
      const botInfo = await polybotCore.getBotInfo(0);
      expect(botInfo.isActive).to.equal(true);
    });

    it("Should handle mixed operations under load", async function () {
      const { polybotCore, users, owner } = await loadFixture(deployPolybotCoreFixture);

      const mixedOps = 50;
      const operations = [];

      // First create some bots to avoid race conditions
      await polybotCore.connect(users[0]).createBot("MixedTestBot1", 1000);
      await polybotCore.connect(users[1]).createBot("MixedTestBot2", 2000);

      // Mix of different operation types (avoiding operations on non-existent bots)
      for (let i = 0; i < mixedOps; i++) {
        const user = users[i % users.length];

        if (i % 4 === 0) {
          operations.push(polybotCore.connect(user).createBot(`MixedBot${i}`, i));
        } else if (i % 4 === 1) {
          operations.push(polybotCore.connect(users[0]).updateBotConfig(0, i * 1000));
        } else if (i % 4 === 2) {
          operations.push(polybotCore.connect(users[1]).updateBotConfig(1, i * 2000));
        } else if (i % 4 === 3) {
          operations.push(polybotCore.totalBots());
        }
      }

      const startTime = process.hrtime.bigint();
      await Promise.all(operations);
      const endTime = process.hrtime.bigint();

      const totalTime = Number(endTime - startTime) / 1_000_000;
      console.log(`${mixedOps} mixed operations completed in: ${totalTime.toFixed(2)}ms`);

      expect(totalTime).to.be.lessThan(15000); // Should complete within 15 seconds
    });
  });
});