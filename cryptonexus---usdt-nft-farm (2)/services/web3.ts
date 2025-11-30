import { ethers } from 'ethers';

// Replace with your deployed contract addresses
const FARM_CONTRACT_ADDRESS = "0x80B6929938eecb2dfD879692bC5e1044Cf28Ab11";
const NFT_COLLECTION_ADDRESS = "0xd534Bc0a7Fe31dFfd629e30CF9fcb8D4eca2d44b";
const REWARD_TOKEN_ADDRESS = "0x041D608433Cc7c36B28Dee315c7716AdFFBEbe4e";

// ABIs
const FARM_ABI = [
    "function stake(uint256 tokenId) external",
    "function withdraw(uint256 tokenId) external",
    "function claimReward(uint256 tokenId) external",
    "function calculateReward(uint256 tokenId) public view returns (uint256)",
    "function getStakedTokens(address user) external view returns (uint256[])",
    "function getTotalClaimable(address user) external view returns (uint256)"
];

const NFT_ABI = [
    "function balanceOf(address owner) view returns (uint256)",
    "function tokenOfOwnerByIndex(address owner, uint256 index) view returns (uint256)",
    "function approve(address to, uint256 tokenId) external",
    "function isApprovedForAll(address owner, address operator) view returns (bool)",
    "function setApprovalForAll(address operator, bool approved) external",
    "function tokenURI(uint256 tokenId) view returns (string)",
    "function getFarmingSpeed(uint256 tokenId) external view returns (uint256)"
];

const TOKEN_ABI = [
    "function balanceOf(address account) view returns (uint256)"
];

// Polygon Mainnet Params
const POLYGON_CHAIN_ID = '0x89'; // 137 in hex
const POLYGON_RPC_URL = 'https://polygon-rpc.com/';

export const connectWallet = async () => {
    if (window.ethereum) {
        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const accounts = await provider.send("eth_requestAccounts", []);

            const network = await provider.getNetwork();
            if (network.chainId !== 137n) {
                await switchToPolygon();
            }

            return accounts[0];
        } catch (error) {
            console.error("Error connecting wallet:", error);
            throw error;
        }
    } else {
        throw new Error("MetaMask not installed");
    }
};

export const switchToPolygon = async () => {
    if (!window.ethereum) return;
    try {
        await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: POLYGON_CHAIN_ID }],
        });
    } catch (switchError: any) {
        if (switchError.code === 4902) {
            try {
                await window.ethereum.request({
                    method: 'wallet_addEthereumChain',
                    params: [
                        {
                            chainId: POLYGON_CHAIN_ID,
                            chainName: 'Polygon Mainnet',
                            rpcUrls: [POLYGON_RPC_URL],
                            nativeCurrency: {
                                name: 'POL',
                                symbol: 'POL',
                                decimals: 18,
                            },
                            blockExplorerUrls: ['https://polygonscan.com/'],
                        },
                    ],
                });
            } catch (addError) {
                console.error("Failed to add Polygon network", addError);
            }
        }
    }
}

export const getFarmingData = async (userAddress: string) => {
    if (!window.ethereum) return {
        walletNfts: [],
        stakedNfts: [],
        pendingRewards: 0,
        tokenBalance: 0
    };

    const provider = new ethers.BrowserProvider(window.ethereum);

    // Simulation Mode (if addresses are placeholders)
    if (FARM_CONTRACT_ADDRESS.includes("YOUR_")) {
        return {
            walletNfts: [0, 1, 2], // Dummy IDs
            stakedNfts: [],
            pendingRewards: 0,
            tokenBalance: 0
        };
    }

    try {
        const nftContract = new ethers.Contract(NFT_COLLECTION_ADDRESS, NFT_ABI, provider);
        const farmContract = new ethers.Contract(FARM_CONTRACT_ADDRESS, FARM_ABI, provider);
        const tokenContract = new ethers.Contract(REWARD_TOKEN_ADDRESS, TOKEN_ABI, provider);

        // 1. Get Wallet NFTs (using Enumerable)
        const balance = await nftContract.balanceOf(userAddress);
        const walletNfts = [];
        for (let i = 0; i < Number(balance); i++) {
            try {
                const tokenId = await nftContract.tokenOfOwnerByIndex(userAddress, i);
                walletNfts.push(Number(tokenId));
            } catch (e) {
                console.warn("Error fetching token index", i);
            }
        }

        // 2. Get Staked NFTs
        const stakedTokens = await farmContract.getStakedTokens(userAddress);
        const stakedNfts = stakedTokens.map((id: bigint) => Number(id));

        // 3. Get Rewards & Balance
        const pendingRewards = await farmContract.getTotalClaimable(userAddress);
        const tokenBalance = await tokenContract.balanceOf(userAddress);

        return {
            walletNfts,
            stakedNfts,
            pendingRewards: Number(ethers.formatEther(pendingRewards)),
            tokenBalance: Number(ethers.formatEther(tokenBalance))
        };
    } catch (e) {
        console.error("Error fetching data", e);
        return { walletNfts: [], stakedNfts: [], pendingRewards: 0, tokenBalance: 0 };
    }
};

export const stakeNFT = async (tokenId: number) => {
    if (!window.ethereum) return;
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const nftContract = new ethers.Contract(NFT_COLLECTION_ADDRESS, NFT_ABI, signer);
    const farmContract = new ethers.Contract(FARM_CONTRACT_ADDRESS, FARM_ABI, signer);

    // Approve
    const isApproved = await nftContract.getApproved(tokenId);
    const isApprovedAll = await nftContract.isApprovedForAll(await signer.getAddress(), FARM_CONTRACT_ADDRESS);

    if (isApproved !== FARM_CONTRACT_ADDRESS && !isApprovedAll) {
        const tx = await nftContract.approve(FARM_CONTRACT_ADDRESS, tokenId);
        await tx.wait();
    }

    const tx = await farmContract.stake(tokenId);
    await tx.wait();
};

export const withdrawNFT = async (tokenId: number) => {
    if (!window.ethereum) return;
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const farmContract = new ethers.Contract(FARM_CONTRACT_ADDRESS, FARM_ABI, signer);

    const tx = await farmContract.withdraw(tokenId);
    await tx.wait();
};

export const claimReward = async (tokenId: number) => {
    if (!window.ethereum) return;
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const farmContract = new ethers.Contract(FARM_CONTRACT_ADDRESS, FARM_ABI, signer);

    const tx = await farmContract.claimReward(tokenId);
    await tx.wait();
};

export const claimAllRewards = async (tokenIds: number[]) => {
    // Contract doesn't have claimAll, so we loop (not ideal for gas, but functional)
    if (!window.ethereum) return;
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const farmContract = new ethers.Contract(FARM_CONTRACT_ADDRESS, FARM_ABI, signer);

    for (const id of tokenIds) {
        try {
            const tx = await farmContract.claimReward(id);
            await tx.wait();
        } catch (e) {
            console.error("Failed to claim for", id, e);
        }
    }
};
