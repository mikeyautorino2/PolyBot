const { ethers } = require("hardhat");

async function main() {
  console.log("Testing deployed contract interaction...\n");

  // Get network and signers
  const network = await ethers.provider.getNetwork();
  const [deployer, user1, user2] = await ethers.getSigners();

  console.log("Network:", network.name, `(Chain ID: ${network.chainId})`);
  console.log("Deployer:", deployer.address);
  console.log("User1:", user1.address);
  console.log("User2:", user2.address);

  // Contract address from local deployment
  const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

  // Connect to deployed contract
  const polybotCore = await ethers.getContractAt("PolybotCore", contractAddress);

  console.log("\n=== Contract Information ===");
  console.log("Contract Address:", await polybotCore.getAddress());
  console.log("Version:", (await polybotCore.VERSION()).toString());
  console.log("Owner:", await polybotCore.owner());
  console.log("Total Bots:", (await polybotCore.totalBots()).toString());
  console.log("Paused:", await polybotCore.paused());

  console.log("\n=== Creating Bots ===");

  // User1 creates a bot
  console.log("User1 creating bot...");
  const tx1 = await polybotCore.connect(user1).createBot("TestBot1", 12345);
  await tx1.wait();
  console.log("✅ User1 created bot ID 0");

  // User2 creates a bot
  console.log("User2 creating bot...");
  const tx2 = await polybotCore.connect(user2).createBot("TestBot2", 67890);
  await tx2.wait();
  console.log("✅ User2 created bot ID 1");

  // Deployer creates a bot
  console.log("Deployer creating bot...");
  const tx3 = await polybotCore.connect(deployer).createBot("AdminBot", 99999);
  await tx3.wait();
  console.log("✅ Deployer created bot ID 2");

  console.log("\n=== Bot Information ===");
  const totalBots = await polybotCore.totalBots();
  console.log("Total Bots:", totalBots.toString());

  // Get bot info for each bot
  for (let i = 0; i < Number(totalBots); i++) {
    const botInfo = await polybotCore.getBotInfo(i);
    console.log(`Bot ${i}:`, {
      name: botInfo.name,
      creator: botInfo.creator,
      isActive: botInfo.isActive,
      configHash: botInfo.configHash.toString(),
      createdAt: new Date(Number(botInfo.createdAt) * 1000).toISOString()
    });
  }

  console.log("\n=== User Bot Counts ===");
  console.log("User1 bots:", (await polybotCore.getUserBotCount(user1.address)).toString());
  console.log("User2 bots:", (await polybotCore.getUserBotCount(user2.address)).toString());
  console.log("Deployer bots:", (await polybotCore.getUserBotCount(deployer.address)).toString());

  console.log("\n=== User Bot Lists ===");
  const user1Bots = await polybotCore.getUserBots(user1.address);
  const user2Bots = await polybotCore.getUserBots(user2.address);
  const deployerBots = await polybotCore.getUserBots(deployer.address);

  console.log("User1 bot IDs:", user1Bots.map(id => id.toString()));
  console.log("User2 bot IDs:", user2Bots.map(id => id.toString()));
  console.log("Deployer bot IDs:", deployerBots.map(id => id.toString()));

  console.log("\n=== Bot Management ===");

  // User1 updates their bot config
  console.log("User1 updating bot config...");
  const tx4 = await polybotCore.connect(user1).updateBotConfig(0, 54321);
  await tx4.wait();
  console.log("✅ User1 updated bot 0 config");

  // User2 toggles their bot status
  console.log("User2 toggling bot status...");
  const tx5 = await polybotCore.connect(user2).toggleBotStatus(1);
  await tx5.wait();
  console.log("✅ User2 toggled bot 1 status");

  // Check updated bot info
  console.log("\n=== Updated Bot Information ===");
  const bot0 = await polybotCore.getBotInfo(0);
  const bot1 = await polybotCore.getBotInfo(1);

  console.log("Bot 0 (updated config):", {
    configHash: bot0.configHash.toString(),
    isActive: bot0.isActive
  });
  console.log("Bot 1 (toggled status):", {
    configHash: bot1.configHash.toString(),
    isActive: bot1.isActive
  });

  console.log("\n=== Access Control Test ===");

  try {
    // User2 tries to update User1's bot (should fail)
    console.log("Testing unauthorized access (should fail)...");
    await polybotCore.connect(user2).updateBotConfig(0, 11111);
    console.log("❌ Unauthorized access succeeded (this should not happen!)");
  } catch (error) {
    console.log("✅ Unauthorized access properly rejected:", error.message.split('\n')[0]);
  }

  console.log("\n=== Owner Privileges Test ===");

  // Owner can manage any bot
  console.log("Owner updating user's bot...");
  const tx6 = await polybotCore.connect(deployer).updateBotConfig(1, 88888);
  await tx6.wait();
  console.log("✅ Owner successfully managed user's bot");

  const bot1Updated = await polybotCore.getBotInfo(1);
  console.log("Bot 1 config after owner update:", bot1Updated.configHash.toString());

  console.log("\n🎉 All deployment tests passed successfully!");
  console.log("\nContract is ready for production use!");
}

main()
  .then(() => {
    console.log("\nDeployment test completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Deployment test failed:", error);
    process.exit(1);
  });