const hre = require("hardhat");

async function main() {
    console.log("Starting deployment...");

    const [deployer] = await hre.ethers.getSigners();
    console.log("Deploying contracts with the account:", deployer.address);

    // 1. Deploy SpeedNFT
    const SpeedNFT = await hre.ethers.getContractFactory("SpeedNFT");
    const speedNFT = await SpeedNFT.deploy();
    await speedNFT.waitForDeployment();
    const speedNFTAddress = await speedNFT.getAddress();
    console.log(`SpeedNFT deployed to: ${speedNFTAddress}`);

    // 2. Deploy RewardToken
    const RewardToken = await hre.ethers.getContractFactory("RewardToken");
    const rewardToken = await RewardToken.deploy();
    await rewardToken.waitForDeployment();
    const rewardTokenAddress = await rewardToken.getAddress();
    console.log(`RewardToken deployed to: ${rewardTokenAddress}`);

    // 3. Deploy NFTFarm
    const NFTFarm = await hre.ethers.getContractFactory("NFTFarm");
    const nftFarm = await NFTFarm.deploy(rewardTokenAddress, speedNFTAddress);
    await nftFarm.waitForDeployment();
    const nftFarmAddress = await nftFarm.getAddress();
    console.log(`NFTFarm deployed to: ${nftFarmAddress}`);

    // 4. Transfer Ownership of RewardToken to NFTFarm (so it can mint)
    console.log("Transferring RewardToken ownership to NFTFarm...");
    await rewardToken.transferOwnership(nftFarmAddress);
    console.log("Ownership transferred!");

    // 5. Mint some SpeedNFTs for testing (Optional)
    console.log("Minting test NFTs...");
    // Mint ID 0 with speed 10
    await speedNFT.mint(deployer.address, 10);
    // Mint ID 1 with speed 20
    await speedNFT.mint(deployer.address, 20);
    // Mint ID 2 with speed 50
    await speedNFT.mint(deployer.address, 50);
    console.log("Minted 3 NFTs to deployer.");

    console.log("\nDeployment Complete!");
    console.log("----------------------------------------------------");
    console.log(`SPEED_NFT_ADDRESS="${speedNFTAddress}"`);
    console.log(`REWARD_TOKEN_ADDRESS="${rewardTokenAddress}"`);
    console.log(`FARM_CONTRACT_ADDRESS="${nftFarmAddress}"`);
    console.log("----------------------------------------------------");
    console.log("Please update these addresses in services/web3.ts");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
