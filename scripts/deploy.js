const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

  const PolybotCore = await ethers.getContractFactory("PolybotCore");
  const polybotCore = await PolybotCore.deploy();

  await polybotCore.waitForDeployment();

  console.log("PolybotCore deployed to:", await polybotCore.getAddress());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });