const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // Deploy EnergyCreditWrapper
  const EnergyCreditWrapper = await hre.ethers.getContractFactory("EnergyCreditWrapper");
  const wrapper = await EnergyCreditWrapper.deploy(
    "Energy Credit",
    "ENERGY",
    ethers.parseEther("1000000"), // 1M max supply
    deployer.address
  );
  await wrapper.waitForDeployment();
  console.log("EnergyCreditWrapper deployed to:", await wrapper.getAddress());

  // Deploy BridgeAdapter
  const BridgeAdapter = await hre.ethers.getContractFactory("BridgeAdapter");
  const bridge = await BridgeAdapter.deploy(
    await wrapper.getAddress(),
    deployer.address
  );
  await bridge.waitForDeployment();
  console.log("BridgeAdapter deployed to:", await bridge.getAddress());

  // Set bridge adapter in wrapper
  await wrapper.setBridgeAdapter(await bridge.getAddress());
  console.log("Bridge adapter set in wrapper");

  // Deploy GudMarketAdapter (requires Gud Trading Engine address)
  // Note: In production, use actual Gud Trading Engine contract address
  const gudEngineAddress = process.env.GUD_ENGINE_ADDRESS || deployer.address; // Placeholder
  
  const GudMarketAdapter = await hre.ethers.getContractFactory("GudMarketAdapter");
  const marketAdapter = await GudMarketAdapter.deploy(
    await wrapper.getAddress(),
    process.env.QUOTE_TOKEN_ADDRESS || deployer.address, // Placeholder for quote token
    gudEngineAddress,
    deployer.address
  );
  await marketAdapter.waitForDeployment();
  console.log("GudMarketAdapter deployed to:", await marketAdapter.getAddress());

  console.log("\n=== Deployment Summary ===");
  console.log("EnergyCreditWrapper:", await wrapper.getAddress());
  console.log("BridgeAdapter:", await bridge.getAddress());
  console.log("GudMarketAdapter:", await marketAdapter.getAddress());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

