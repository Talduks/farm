import React, { useState, useEffect } from 'react';
import { connectWallet, getFarmingData } from './services/web3';
import WalletConnect from './components/WalletConnect';
import Dashboard from './components/Dashboard';
import { motion } from 'framer-motion';
import { Rocket } from 'lucide-react';

function App() {
  const [account, setAccount] = useState<string | null>(null);
  const [data, setData] = useState({
    walletNfts: [] as number[],
    stakedNfts: [] as number[],
    pendingRewards: 0,
    tokenBalance: 0
  });
  const [loading, setLoading] = useState<boolean>(false);

  const fetchData = async (userAccount: string) => {
    const farmingData = await getFarmingData(userAccount);
    setData(farmingData);
  };

  const handleConnect = async () => {
    try {
      setLoading(true);
      const userAccount = await connectWallet();
      setAccount(userAccount);
      await fetchData(userAccount);
    } catch (error) {
      console.error("Connection failed", error);
      alert("Falha ao conectar carteira. Verifique se você tem o MetaMask instalado.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (window.ethereum && window.ethereum.selectedAddress) {
      handleConnect();
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#0f172a] text-white font-sans selection:bg-purple-500 selection:text-white overflow-hidden relative">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8 flex flex-col items-center min-h-screen">
        {/* Header */}
        <header className="w-full flex justify-between items-center mb-8">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg">
              <Rocket size={24} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
              NFT Farm Pro
            </h1>
          </div>
          <WalletConnect account={account} onConnect={handleConnect} />
        </header>

        {/* Main Content */}
        <main className="flex-1 flex flex-col items-center w-full">
          {!account ? (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center mt-20"
            >
              <h2 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
                Staking Real <br />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400">
                  Ganhos Reais
                </span>
              </h2>
              <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-12">
                Deposite seus NFTs no contrato inteligente e ganhe tokens FARM a cada bloco.
                Segurança total na rede Polygon.
              </p>
              <div className="p-8 border border-white/10 rounded-2xl bg-white/5 backdrop-blur-sm inline-block">
                <p className="text-gray-300 mb-4">Conecte sua carteira para começar</p>
                <div className="h-2 w-32 bg-gray-700 rounded-full mx-auto overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-purple-500 to-blue-500 w-1/2 animate-pulse" />
                </div>
              </div>
            </motion.div>
          ) : (
            <Dashboard
              walletNfts={data.walletNfts}
              stakedNfts={data.stakedNfts}
              pendingRewards={data.pendingRewards}
              tokenBalance={data.tokenBalance}
              refreshData={() => account && fetchData(account)}
            />
          )}
        </main>

        {/* Footer */}
        <footer className="w-full text-center py-8 text-gray-500 text-sm mt-12">
          &copy; 2024 NFT Farm Pro. Todos os direitos reservados.
        </footer>
      </div>
    </div>
  );
}

export default App;
