const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // Self Onchain Verifier 地址（需要根據實際 SDK 部署調整）
  const selfOnchainVerifier = process.env.SELF_ONCHAIN_VERIFIER_ADDRESS || deployer.address;

  // Deploy ComplianceGate
  const ComplianceGate = await hre.ethers.getContractFactory("ComplianceGate");
  const complianceGate = await ComplianceGate.deploy(
    selfOnchainVerifier,
    deployer.address
  );
  await complianceGate.waitForDeployment();

  console.log("ComplianceGate deployed to:", await complianceGate.getAddress());
  console.log("\n=== Deployment Summary ===");
  console.log("ComplianceGate:", await complianceGate.getAddress());
  console.log("Self Onchain Verifier:", selfOnchainVerifier);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

