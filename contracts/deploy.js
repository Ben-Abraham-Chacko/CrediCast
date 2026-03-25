const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("═══════════════════════════════════════");
  console.log("  CrediCast Deployment");
  console.log("═══════════════════════════════════════");
  console.log("  Deployer :", deployer.address);
  console.log("  Balance  :", ethers.formatEther(await deployer.provider.getBalance(deployer.address)), "ETH");
  console.log("───────────────────────────────────────");

  console.log("\n⏳ Deploying CrediCast...");
  const CrediCast = await ethers.getContractFactory("CrediCast");
  const contract  = await CrediCast.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("✅ CrediCast deployed to:", address);
  console.log("   Admin address          :", deployer.address);

  console.log("\n═══════════════════════════════════════");
  console.log("  Next Steps");
  console.log("═══════════════════════════════════════");
  console.log("  1. Copy contract address above");
  console.log("  2. Paste into:");
  console.log("     frontend/src/utils/contract.js → CONTRACT_ADDRESS");
  console.log("  3. Start the frontend: cd frontend && npm run dev");
  console.log("═══════════════════════════════════════\n");

  // Verify on Etherscan (if API key present)
  if (process.env.ETHERSCAN_API_KEY && network.name !== "localhost") {
    console.log("⏳ Waiting for block confirmations...");
    await contract.deploymentTransaction().wait(5);
    console.log("🔍 Verifying on Etherscan...");
    try {
      await hre.run("verify:verify", { address });
      console.log("✅ Verified on Etherscan");
    } catch (e) {
      console.log("⚠️  Verification failed:", e.message);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
