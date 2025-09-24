const { ethers, run } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Starting deployment and verification process...\n");

  // Get network info
  const network = await ethers.provider.getNetwork();
  const [deployer] = await ethers.getSigners();

  console.log("Network:", network.name, `(Chain ID: ${network.chainId})`);
  console.log("Deploying with account:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH\n");

  // Deploy PolybotCore
  console.log("Deploying PolybotCore...");
  const PolybotCore = await ethers.getContractFactory("PolybotCore");

  const deployTx = await PolybotCore.deploy();
  console.log("Deploy transaction hash:", deployTx.deploymentTransaction()?.hash);

  await deployTx.waitForDeployment();
  const contractAddress = await deployTx.getAddress();

  console.log("PolybotCore deployed to:", contractAddress);

  // Wait for confirmations before verification
  const waitConfirmations = process.env.DEPLOY_WAIT_CONFIRMATIONS || 6;
  console.log(`\nWaiting for ${waitConfirmations} confirmations...`);

  const receipt = await deployTx.deploymentTransaction()?.wait(waitConfirmations);
  console.log(`Confirmed in block: ${receipt?.blockNumber}`);

  // Save deployment info
  const deploymentInfo = {
    network: network.name,
    chainId: network.chainId.toString(),
    contractAddress: contractAddress,
    deployer: deployer.address,
    blockNumber: receipt?.blockNumber,
    transactionHash: deployTx.deploymentTransaction()?.hash,
    timestamp: new Date().toISOString(),
    gasUsed: receipt?.gasUsed.toString(),
    gasPrice: receipt?.gasPrice?.toString()
  };

  const deploymentsDir = "./deployments";
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  const deploymentFile = path.join(deploymentsDir, `${network.name}-${network.chainId}.json`);
  fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));
  console.log(`Deployment info saved to: ${deploymentFile}`);

  // Contract verification
  if (process.env.DEPLOY_VERIFY === "true" && network.chainId !== 31337n) {
    console.log("\nStarting contract verification...");

    try {
      await run("verify:verify", {
        address: contractAddress,
        constructorArguments: [],
      });
      console.log("Contract verified successfully!");
    } catch (error) {
      if (error.message.toLowerCase().includes("already verified")) {
        console.log("Contract source code already verified");
      } else {
        console.error("Verification failed:", error.message);
      }
    }
  } else {
    console.log("Skipping verification (DEPLOY_VERIFY not set or local network)");
  }

  // Contract interaction test
  console.log("\nTesting deployed contract...");
  const polybotCore = await ethers.getContractAt("PolybotCore", contractAddress);

  const version = await polybotCore.VERSION();
  const owner = await polybotCore.owner();
  const totalBots = await polybotCore.totalBots();

  console.log("Contract version:", version.toString());
  console.log("Contract owner:", owner);
  console.log("Total bots:", totalBots.toString());

  console.log("\n✅ Deployment completed successfully!");
  console.log("Contract address:", contractAddress);

  return contractAddress;
}

main()
  .then((contractAddress) => {
    console.log(`\nDeployment completed. Contract: ${contractAddress}`);
    process.exit(0);
  })
  .catch((error) => {
    console.error("Deployment failed:", error);
    process.exit(1);
  });