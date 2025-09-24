const { run } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const network = await ethers.provider.getNetwork();
  const networkName = network.name;
  const chainId = network.chainId;

  console.log(`Verifying contract on ${networkName} (Chain ID: ${chainId})`);

  // Read deployment info
  const deploymentFile = path.join("./deployments", `${networkName}-${chainId}.json`);

  if (!fs.existsSync(deploymentFile)) {
    console.error(`Deployment file not found: ${deploymentFile}`);
    console.error("Please run deployment first or provide contract address manually");
    process.exit(1);
  }

  const deploymentInfo = JSON.parse(fs.readFileSync(deploymentFile, "utf8"));
  const contractAddress = deploymentInfo.contractAddress;

  if (!contractAddress) {
    console.error("Contract address not found in deployment info");
    process.exit(1);
  }

  console.log("Contract address:", contractAddress);

  try {
    console.log("Starting verification...");

    await run("verify:verify", {
      address: contractAddress,
      constructorArguments: [], // PolybotCore has no constructor arguments
    });

    console.log("✅ Contract verified successfully!");

  } catch (error) {
    if (error.message.toLowerCase().includes("already verified")) {
      console.log("✅ Contract source code already verified");
    } else {
      console.error("❌ Verification failed:", error.message);

      // Additional debugging info
      console.log("\nDebugging info:");
      console.log("- Make sure the contract was compiled with the same Solidity version");
      console.log("- Ensure the optimizer settings match the deployed contract");
      console.log("- Verify the constructor arguments are correct");
      console.log("- Check if the block explorer API key is valid");

      process.exit(1);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Script failed:", error);
    process.exit(1);
  });