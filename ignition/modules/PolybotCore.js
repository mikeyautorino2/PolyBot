const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

module.exports = buildModule("PolybotCoreModule", (m) => {
  const polybotCore = m.contract("PolybotCore");

  return { polybotCore };
});