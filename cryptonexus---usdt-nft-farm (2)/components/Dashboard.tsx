import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Layers, Coins } from 'lucide-react';
import { stakeNFT, withdrawNFT, claimAllRewards } from '../services/web3';

interface DashboardProps {
    walletNfts: number[];
    stakedNfts: number[];
    pendingRewards: number;
    tokenBalance: number;
    refreshData: () => void;
}

const NFTCard = ({ id, actionLabel, onAction, color }: any) => (
    <motion.div
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/5 border border-white/10 p-4 rounded-xl flex flex-col items-center gap-3"
    >
        <div className={`w-16 h-16 rounded-lg ${color} flex items-center justify-center text-white font-bold text-xl`}>
            #{id}
        </div>
        <button
            onClick={() => onAction(id)}
            className="text-xs px-3 py-1 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-white"
        >
            {actionLabel}
        </button>
    </motion.div>
);

const Dashboard: React.FC<DashboardProps> = ({ walletNfts, stakedNfts, pendingRewards, tokenBalance, refreshData }) => {
    const [liveRewards, setLiveRewards] = useState(pendingRewards);

    useEffect(() => {
        setLiveRewards(pendingRewards);
        if (stakedNfts.length > 0) {
            const interval = setInterval(() => {
                setLiveRewards(prev => prev + (0.0000001 * stakedNfts.length)); // Visual simulation
            }, 100);
            return () => clearInterval(interval);
        }
    }, [pendingRewards, stakedNfts.length]);

    const handleStake = async (id: number) => {
        try {
            await stakeNFT(id);
            refreshData();
        } catch (e) {
            console.error(e);
            alert("Erro ao fazer Stake");
        }
    };

    const handleUnstake = async (id: number) => {
        try {
            await withdrawNFT(id);
            refreshData();
        } catch (e) {
            console.error(e);
            alert("Erro ao fazer Withdraw");
        }
    };

    const handleClaim = async () => {
        try {
            await claimAllRewards(stakedNfts);
            refreshData();
        } catch (e) {
            console.error(e);
            alert("Erro ao clamar recompensas");
        }
    };

    return (
        <div className="w-full max-w-5xl mt-12 flex flex-col gap-8">
            {/* Stats Row */}
            <div className="flex flex-wrap justify-center gap-6">
                <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 flex items-center gap-4 min-w-[200px]">
                    <div className="p-3 bg-yellow-500/20 rounded-full text-yellow-500"><Coins size={24} /></div>
                    <div>
                        <p className="text-xs text-gray-400 uppercase">Saldo FARM</p>
                        <p className="text-2xl font-bold text-white">{tokenBalance.toFixed(2)}</p>
                    </div>
                </div>

                <div className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 backdrop-blur-md p-6 rounded-2xl border border-purple-500/30 flex items-center justify-between gap-8 min-w-[300px]">
                    <div>
                        <p className="text-xs text-purple-300 uppercase">Recompensas Pendentes</p>
                        <p className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                            {liveRewards.toFixed(6)}
                        </p>
                    </div>
                    <button
                        onClick={handleClaim}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg font-bold text-white shadow-lg transition-all"
                    >
                        Resgatar Tudo
                    </button>
                </div>
            </div>

            {/* Main Grid */}
            <div className="grid md:grid-cols-2 gap-8">
                {/* Wallet Inventory */}
                <div className="bg-[#1e293b]/50 rounded-3xl p-6 border border-white/5">
                    <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <Layers size={20} className="text-blue-400" />
                        Sua Carteira <span className="text-sm font-normal text-gray-500">({walletNfts.length})</span>
                    </h3>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {walletNfts.map(id => (
                            <NFTCard
                                key={id}
                                id={id}
                                actionLabel="Stake"
                                onAction={handleStake}
                                color="bg-blue-600"
                            />
                        ))}
                        {walletNfts.length === 0 && (
                            <p className="col-span-full text-center text-gray-500 py-8">Nenhum NFT encontrado</p>
                        )}
                    </div>
                </div>

                {/* Staked Inventory */}
                <div className="bg-[#1e293b]/50 rounded-3xl p-6 border border-purple-500/20 shadow-[0_0_30px_rgba(168,85,247,0.1)]">
                    <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <Zap size={20} className="text-purple-400" />
                        Em Staking <span className="text-sm font-normal text-gray-500">({stakedNfts.length})</span>
                    </h3>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {stakedNfts.map(id => (
                            <NFTCard
                                key={id}
                                id={id}
                                actionLabel="Sacar"
                                onAction={handleUnstake}
                                color="bg-purple-600"
                            />
                        ))}
                        {stakedNfts.length === 0 && (
                            <p className="col-span-full text-center text-gray-500 py-8">Nenhum NFT em Staking</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
