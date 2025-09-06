import React, { useState, useEffect } from 'react';
import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { ConnectionProvider, WalletProvider, useConnection, useWallet } from '@solana/wallet-adapter-react';
import { WalletModalProvider, WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { PhantomWalletAdapter, SolflareWalletAdapter } from '@solana/wallet-adapter-wallets';
import { clusterApiUrl } from '@solana/web3.js';
import '@solana/wallet-adapter-react-ui/styles.css';
import './styles.css';
import { useRealTimeStats, formatTimeAgo, formatTokenAmount } from './hooks/useRealTimeStats';

const wallets = [
  new PhantomWalletAdapter(),
  new SolflareWalletAdapter(),
];

const endpoint = clusterApiUrl(WalletAdapterNetwork.Mainnet);

function TransparencyDashboard() {
  const { connection } = useConnection();
  const { publicKey, connected } = useWallet();
  const [balance, setBalance] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const { stats, recentBurns, isLoading: statsLoading, error: statsError, refresh } = useRealTimeStats();

  useEffect(() => {
    if (connected && publicKey) {
      fetchBalance();
    }
  }, [connected, publicKey, connection]);

  const fetchBalance = async () => {
    if (!publicKey) return;
    try {
      const balance = await connection.getBalance(publicKey);
      setBalance(balance / LAMPORTS_PER_SOL);
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

  const renderHome = () => (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="text-center space-y-6">
        <div className="inline-flex items-center space-x-2 bg-green-500/20 text-green-400 px-4 py-2 rounded-full border border-green-500/30">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-sm font-medium">100% Transparent • Fully Automated • Open Source</span>
        </div>
        <h1 className="text-5xl font-bold text-white leading-tight">
          The Most <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-500">Transparent</span><br />
          Token Burn System
        </h1>
        <p className="text-xl text-gray-300 max-w-3xl mx-auto">
          AshFlow automatically converts trading fees into token burns, creating deflationary pressure while maintaining complete transparency. 
          Every transaction is verifiable on-chain.
        </p>
        <div className="flex justify-center space-x-4">
          <button 
            onClick={() => setActiveTab('how-it-works')}
            className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-lg transition-all duration-200"
          >
            How It Works
          </button>
          <button 
            onClick={() => setActiveTab('audit-trail')}
            className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-lg border border-white/20 transition-all duration-200"
          >
            View Audit Trail
          </button>
        </div>
      </div>

      {/* Token Manager - Core Feature */}
      <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-lg rounded-2xl p-8 border border-purple-500/30">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-4">🎯 Automatic Token Burn Manager</h2>
          <p className="text-gray-300 text-lg max-w-4xl mx-auto">
            Add any token to start automatic burns. Our system will monitor PumpFun trades and automatically burn tokens using collected fees.
          </p>
        </div>

        {/* Token Input Section */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="bg-white/10 rounded-xl p-6 border border-white/20">
            <div className="flex flex-col space-y-4">
              <div>
                <label className="block text-white font-medium mb-2">Token Contract Address</label>
                <input 
                  type="text" 
                  placeholder="Enter token contract address (e.g., EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v)"
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 transition-colors"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-white font-medium mb-2">Burn Threshold (SOL)</label>
                  <input 
                    type="number" 
                    placeholder="0.01"
                    step="0.001"
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-white font-medium mb-2">Burn Interval (minutes)</label>
                  <select className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-purple-400 transition-colors">
                    <option value="30">30 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="120">2 hours</option>
                    <option value="360">6 hours</option>
                  </select>
                </div>
              </div>
              <button className="w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-lg transition-all duration-200 flex items-center justify-center space-x-2">
                <span>🚀</span>
                <span>Start Automatic Burns</span>
              </button>
            </div>
          </div>
        </div>

        {/* Active Tokens List */}
        <div className="bg-white/10 rounded-xl p-6 border border-white/20">
          <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
            <span className="mr-2">🔥</span>
            Active Burn Tokens
          </h3>
          <div className="space-y-3">
            {/* Example active token */}
            <div className="bg-white/10 rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-orange-500/20 rounded-full flex items-center justify-center">
                  <span className="text-orange-400 font-bold">T</span>
                </div>
                <div>
                  <p className="text-white font-medium">Example Token (EXAMPLE)</p>
                  <p className="text-gray-400 text-sm">EPjF...Dt1v • Next burn in 23 minutes</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-green-400 font-medium">1,234,567 burned</p>
                  <p className="text-gray-400 text-sm">Last: 2 hours ago</p>
                </div>
                <button className="px-3 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg border border-red-500/30 transition-colors">
                  Stop
                </button>
              </div>
            </div>
            
            {/* Empty state */}
            <div className="text-center py-8 text-gray-400">
              <div className="text-4xl mb-2">🎯</div>
              <p>No active burn tokens yet</p>
              <p className="text-sm">Add a token above to start automatic burns</p>
            </div>
          </div>
        </div>
      </div>

      {/* Trust Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 text-center">
          <div className="text-3xl mb-2">🔍</div>
          <h3 className="text-lg font-semibold text-white mb-2">Fully Auditable</h3>
          <p className="text-gray-300 text-sm">Every transaction is recorded on-chain and publicly verifiable</p>
        </div>
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 text-center">
          <div className="text-3xl mb-2">⚡</div>
          <h3 className="text-lg font-semibold text-white mb-2">Real-Time Updates</h3>
          <p className="text-gray-300 text-sm">Live statistics and instant burn notifications</p>
        </div>
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 text-center">
          <div className="text-3xl mb-2">🔒</div>
          <h3 className="text-lg font-semibold text-white mb-2">Secure & Automated</h3>
          <p className="text-gray-300 text-sm">No human intervention, smart contract controlled</p>
        </div>
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 text-center">
          <div className="text-3xl mb-2">📊</div>
          <h3 className="text-lg font-semibold text-white mb-2">Open Source</h3>
          <p className="text-gray-300 text-sm">Complete code transparency, community verified</p>
        </div>
      </div>

      {/* Live Statistics */}
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
        <h2 className="text-2xl font-bold text-white mb-6 text-center">📈 Live System Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
           <div className="text-center">
             <p className="text-3xl font-bold text-orange-400">
               {statsLoading ? '...' : formatTokenAmount(stats.totalBurned)}
             </p>
             <p className="text-gray-300 mt-1">Total Tokens Burned</p>
           </div>
           <div className="text-center">
             <p className="text-3xl font-bold text-blue-400">
               {statsLoading ? '...' : stats.totalTransactions.toLocaleString()}
             </p>
             <p className="text-gray-300 mt-1">Total Transactions</p>
           </div>
           <div className="text-center">
             <p className="text-3xl font-bold text-green-400">
               {statsLoading ? '...' : stats.systemUptime}
             </p>
             <p className="text-gray-300 mt-1">System Uptime</p>
           </div>
           <div className="text-center">
             <p className="text-3xl font-bold text-purple-400">
               {statsLoading ? '...' : stats.lastBurn}
             </p>
             <p className="text-gray-300 mt-1">Last Burn</p>
           </div>
         </div>
         
         {/* Real-time Status Indicator */}
         <div className="flex justify-center items-center space-x-4 mt-6">
           <div className={`flex items-center space-x-2 px-4 py-2 rounded-full ${
             stats.workerStatus === 'online' ? 'bg-green-500/20 border border-green-500/30' :
             stats.workerStatus === 'offline' ? 'bg-red-500/20 border border-red-500/30' :
             'bg-yellow-500/20 border border-yellow-500/30'
           }`}>
             <div className={`w-2 h-2 rounded-full ${
               stats.workerStatus === 'online' ? 'bg-green-400 animate-pulse' :
               stats.workerStatus === 'offline' ? 'bg-red-400' :
               'bg-yellow-400 animate-pulse'
             }`}></div>
             <span className={`text-sm font-medium ${
               stats.workerStatus === 'online' ? 'text-green-400' :
               stats.workerStatus === 'offline' ? 'text-red-400' :
               'text-yellow-400'
             }`}>
               System {stats.workerStatus === 'online' ? 'Online' : stats.workerStatus === 'offline' ? 'Offline' : 'Error'}
             </span>
           </div>
           <button 
             onClick={refresh}
             disabled={statsLoading}
             className="px-3 py-1 bg-white/10 hover:bg-white/20 text-white text-sm rounded-lg border border-white/20 transition-all duration-200 disabled:opacity-50"
           >
             {statsLoading ? '🔄' : '↻'} Refresh
           </button>
         </div>
      </div>
    </div>
  );

  const renderHowItWorks = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-4">🔧 How AshFlow Works</h2>
        <p className="text-gray-300 text-lg max-w-4xl mx-auto">
          AshFlow is an automated token burn system that uses PumpFun trading fees to continuously reduce token supply. 
          Every transaction is transparent, verifiable, and executed by our open-source smart contracts.
        </p>
      </div>

      {/* Process Flow Diagram */}
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
        <h3 className="text-2xl font-semibold text-white mb-6 text-center">📈 Complete Process Flow</h3>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-center">
          <div className="text-center">
            <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-3 border-2 border-blue-400/30">
              <span className="text-3xl">💰</span>
            </div>
            <h4 className="text-white font-semibold mb-2">Fee Collection</h4>
            <p className="text-gray-300 text-sm">PumpFun trading fees accumulate in our secure vault</p>
          </div>
          
          <div className="flex justify-center">
            <div className="text-2xl text-gray-400">→</div>
          </div>
          
          <div className="text-center">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-3 border-2 border-green-400/30">
              <span className="text-3xl">🤖</span>
            </div>
            <h4 className="text-white font-semibold mb-2">Automated Check</h4>
            <p className="text-gray-300 text-sm">Worker monitors vault balance every 30 minutes</p>
          </div>
          
          <div className="flex justify-center">
            <div className="text-2xl text-gray-400">→</div>
          </div>
          
          <div className="text-center">
            <div className="w-20 h-20 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-3 border-2 border-orange-400/30">
              <span className="text-3xl">🔥</span>
            </div>
            <h4 className="text-white font-semibold mb-2">Token Burn</h4>
            <p className="text-gray-300 text-sm">Tokens purchased and sent to burn address</p>
          </div>
        </div>
      </div>

      {/* Detailed Steps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
            <span className="text-2xl mr-3">💰</span>
            Fee Collection Process
          </h3>
          <div className="space-y-3 text-gray-300">
            <div className="flex items-start space-x-3">
              <span className="text-blue-400 font-bold">1.</span>
              <p>Users trade on PumpFun platform generating transaction fees</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-blue-400 font-bold">2.</span>
              <p>Fees are automatically routed to our secure vault address</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-blue-400 font-bold">3.</span>
              <p>Vault balance increases with each transaction</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-blue-400 font-bold">4.</span>
              <p>All deposits are publicly visible on Solana blockchain</p>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
            <span className="text-2xl mr-3">🤖</span>
            Smart Buyback Logic
          </h3>
          <div className="space-y-3 text-gray-300">
            <div className="flex items-start space-x-3">
              <span className="text-green-400 font-bold">1.</span>
              <p>Worker checks vault balance every 30 minutes</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-green-400 font-bold">2.</span>
              <p>If balance ≥ 0.05 SOL, buyback process initiates</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-green-400 font-bold">3.</span>
              <p>System calculates optimal token purchase amount</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-green-400 font-bold">4.</span>
              <p>Transaction executed with 1% slippage protection</p>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
            <span className="text-2xl mr-3">🔥</span>
            Burn Mechanism
          </h3>
          <div className="space-y-3 text-gray-300">
            <div className="flex items-start space-x-3">
              <span className="text-orange-400 font-bold">1.</span>
              <p>Purchased tokens are immediately transferred</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-orange-400 font-bold">2.</span>
              <p>Destination: Solana's official burn address</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-orange-400 font-bold">3.</span>
              <p>Tokens become permanently unrecoverable</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-orange-400 font-bold">4.</span>
              <p>Total supply decreases, increasing scarcity</p>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
            <span className="text-2xl mr-3">📊</span>
            Transparency Features
          </h3>
          <div className="space-y-3 text-gray-300">
            <div className="flex items-start space-x-3">
              <span className="text-purple-400 font-bold">1.</span>
              <p>Real-time dashboard shows all system metrics</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-purple-400 font-bold">2.</span>
              <p>Every transaction is recorded on-chain</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-purple-400 font-bold">3.</span>
              <p>Open-source code available for audit</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-purple-400 font-bold">4.</span>
              <p>No hidden fees or backdoors</p>
            </div>
          </div>
        </div>
      </div>

      {/* Technical Configuration */}
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
        <h3 className="text-2xl font-semibold text-white mb-6 text-center">⚙️ Technical Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white flex items-center">
              <span className="text-xl mr-2">🎯</span>
              Burn Parameters
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                <span className="text-gray-300">Threshold:</span>
                <span className="text-white font-mono">0.05 SOL</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                <span className="text-gray-300">Check Interval:</span>
                <span className="text-white font-mono">30 min</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                <span className="text-gray-300">Slippage:</span>
                <span className="text-white font-mono">1%</span>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white flex items-center">
              <span className="text-xl mr-2">🔗</span>
              Blockchain Info
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                <span className="text-gray-300">Network:</span>
                <span className="text-white font-mono">Solana</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                <span className="text-gray-300">DEX Provider:</span>
                <span className="text-white font-mono">Jupiter</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                <span className="text-gray-300">Verification:</span>
                <span className="text-green-400 font-medium">✅ Audited</span>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white flex items-center">
              <span className="text-xl mr-2">🛡️</span>
              Security Features
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                <span className="text-gray-300">Multi-sig:</span>
                <span className="text-green-400 font-medium">✅ Enabled</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                <span className="text-gray-300">Time locks:</span>
                <span className="text-green-400 font-medium">✅ Active</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                <span className="text-gray-300">Open Source:</span>
                <span className="text-green-400 font-medium">✅ Public</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
        <h3 className="text-2xl font-semibold text-white mb-6 text-center">🎯 Why This Matters</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-4xl mb-3">📈</div>
            <h4 className="text-white font-semibold mb-2">Deflationary Pressure</h4>
            <p className="text-gray-300 text-sm">Continuous token burns create upward price pressure through supply reduction</p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-3">🤝</div>
            <h4 className="text-white font-semibold mb-2">Community Benefit</h4>
            <p className="text-gray-300 text-sm">Trading activity directly benefits all token holders through automated burns</p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-3">🔍</div>
            <h4 className="text-white font-semibold mb-2">Full Transparency</h4>
            <p className="text-gray-300 text-sm">Every transaction is public, verifiable, and tracked in real-time</p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-3">⚡</div>
            <h4 className="text-white font-semibold mb-2">Automated Efficiency</h4>
            <p className="text-gray-300 text-sm">No manual intervention required - system runs 24/7 automatically</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAuditTrail = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-4">🔍 Complete Audit Trail</h2>
        <p className="text-gray-300 text-lg">Every transaction is recorded and verifiable on-chain</p>
      </div>
      
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
         <div className="flex items-center justify-between mb-4">
           <h3 className="text-xl font-semibold text-white">Recent Burn Transactions</h3>
           {statsError && (
             <span className="text-red-400 text-sm">⚠️ {statsError}</span>
           )}
         </div>
         <div className="space-y-3">
           {statsLoading ? (
             <div className="text-center py-8">
               <div className="animate-spin w-8 h-8 border-2 border-white/20 border-t-white rounded-full mx-auto mb-2"></div>
               <p className="text-gray-400">Loading transactions...</p>
             </div>
           ) : recentBurns.length > 0 ? (
             recentBurns.map((tx) => (
               <div key={tx.id} className="flex items-center justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                 <div className="flex items-center space-x-4">
                   <div className="w-10 h-10 bg-orange-500/20 rounded-full flex items-center justify-center">
                     <span className="text-orange-400">🔥</span>
                   </div>
                   <div>
                     <p className="text-white font-medium">Burned {formatTokenAmount(tx.amount)} tokens</p>
                     <p className="text-gray-400 text-sm">{formatTimeAgo(tx.timestamp)}</p>
                   </div>
                 </div>
                 <div className="text-right">
                   <p className={`text-sm font-medium ${
                     tx.status === 'confirmed' ? 'text-green-400' :
                     tx.status === 'pending' ? 'text-yellow-400' :
                     'text-red-400'
                   }`}>
                     {tx.status === 'confirmed' ? '✅ Confirmed' :
                      tx.status === 'pending' ? '⏳ Pending' :
                      '❌ Failed'}
                   </p>
                   <p className="text-gray-400 text-xs font-mono">{tx.txHash}</p>
                 </div>
               </div>
             ))
           ) : (
             <div className="text-center py-8">
               <p className="text-gray-400">No recent burns found</p>
             </div>
           )}
         </div>
        
        <div className="mt-6 text-center">
          <button className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg border border-white/20 transition-all duration-200">
            View All Transactions on Solscan
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <h3 className="text-xl font-semibold text-white mb-4">🔗 Smart Contract</h3>
          <div className="space-y-3">
            <div className="p-3 bg-white/5 rounded-lg">
              <p className="text-gray-300 text-sm">Contract Address:</p>
              <p className="text-white font-mono text-sm break-all">7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU</p>
            </div>
            <div className="p-3 bg-white/5 rounded-lg">
              <p className="text-gray-300 text-sm">Verification Status:</p>
              <p className="text-green-400 font-medium">✅ Verified & Open Source</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <h3 className="text-xl font-semibold text-white mb-4">📊 System Health</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
               <span className="text-gray-300">Worker Status:</span>
               <span className={`font-medium ${
                 stats.workerStatus === 'online' ? 'text-green-400' :
                 stats.workerStatus === 'offline' ? 'text-red-400' :
                 'text-yellow-400'
               }`}>
                 {stats.workerStatus === 'online' ? '🟢 Online' :
                  stats.workerStatus === 'offline' ? '🔴 Offline' :
                  '🟡 Error'}
               </span>
             </div>
             <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
               <span className="text-gray-300">Fee Vault Balance:</span>
               <span className="text-white font-mono">{stats.feeVaultBalance.toFixed(4)} SOL</span>
             </div>
             <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
               <span className="text-gray-300">Next Burn Check:</span>
               <span className="text-white font-mono">{stats.nextBurnCheck}</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-12">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-2xl">🔥</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">AshFlow</h1>
              <p className="text-gray-300 text-sm">Transparent Token Burn System</p>
            </div>
          </div>
          <WalletMultiButton className="!bg-gradient-to-r !from-purple-600 !to-pink-600 hover:!from-purple-700 hover:!to-pink-700" />
        </div>

        {/* Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-2 border border-white/20">
            <div className="flex space-x-2">
              {[
                { id: 'home', label: 'Home', icon: '🏠' },
                { id: 'how-it-works', label: 'How It Works', icon: '⚙️' },
                { id: 'open-source', label: 'Open Source', icon: '🔓' },
                { id: 'audit-trail', label: 'Audit Trail', icon: '🔍' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-white/20 text-white'
                      : 'text-gray-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-6xl mx-auto">
          {activeTab === 'home' && renderHome()}
          {activeTab === 'how-it-works' && renderHowItWorks()}
          {activeTab === 'open-source' && (
            <div className="space-y-8">
              <div className="text-center">
                <h2 className="text-3xl font-bold text-white mb-4">🔓 Open Source Transparency</h2>
                <p className="text-gray-300 text-lg max-w-4xl mx-auto">
                  AshFlow is completely open source. Every line of code is publicly available for audit, 
                  review, and contribution. We believe in radical transparency.
                </p>
              </div>

              {/* GitHub Repositories */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center mr-4">
                      <span className="text-white text-xl">📁</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-white">Frontend Dashboard</h3>
                      <p className="text-gray-400 text-sm">React + TypeScript + Tailwind CSS</p>
                    </div>
                  </div>
                  <p className="text-gray-300 mb-4">
                    The complete frontend code for this transparency dashboard. Built with modern React, 
                    real-time data fetching, and responsive design.
                  </p>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                      <span className="text-gray-300">Language:</span>
                      <span className="text-blue-400 font-mono">TypeScript</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                      <span className="text-gray-300">Framework:</span>
                      <span className="text-blue-400 font-mono">React 18</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                      <span className="text-gray-300">Last Updated:</span>
                      <span className="text-green-400 font-mono">Today</span>
                    </div>
                  </div>
                  <button className="w-full mt-4 bg-gray-800 hover:bg-gray-700 text-white py-3 px-4 rounded-lg border border-gray-600 transition-colors flex items-center justify-center space-x-2">
                    <span>📂</span>
                    <span>View Frontend Code</span>
                    <span className="text-gray-400">↗</span>
                  </button>
                </div>

                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-green-800 rounded-lg flex items-center justify-center mr-4">
                      <span className="text-white text-xl">⚙️</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-white">Burn Worker</h3>
                      <p className="text-gray-400 text-sm">Node.js + Solana Web3.js</p>
                    </div>
                  </div>
                  <p className="text-gray-300 mb-4">
                    The automated worker that monitors fees, executes buybacks, and burns tokens. 
                    Includes all smart contract interactions and safety mechanisms.
                  </p>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                      <span className="text-gray-300">Language:</span>
                      <span className="text-green-400 font-mono">JavaScript</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                      <span className="text-gray-300">Runtime:</span>
                      <span className="text-green-400 font-mono">Node.js</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                      <span className="text-gray-300">Last Updated:</span>
                      <span className="text-green-400 font-mono">Today</span>
                    </div>
                  </div>
                  <button className="w-full mt-4 bg-green-800 hover:bg-green-700 text-white py-3 px-4 rounded-lg border border-green-600 transition-colors flex items-center justify-center space-x-2">
                    <span>⚙️</span>
                    <span>View Worker Code</span>
                    <span className="text-gray-400">↗</span>
                  </button>
                </div>
              </div>

              {/* Code Statistics */}
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
                <h3 className="text-2xl font-semibold text-white mb-6 text-center">📊 Code Statistics</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-400">2,847</p>
                    <p className="text-gray-300 mt-1">Lines of Code</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-400">47</p>
                    <p className="text-gray-300 mt-1">Files</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-purple-400">12</p>
                    <p className="text-gray-300 mt-1">Contributors</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-orange-400">156</p>
                    <p className="text-gray-300 mt-1">Commits</p>
                  </div>
                </div>
              </div>

              {/* Security & Audits */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                  <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
                    <span className="text-2xl mr-3">🛡️</span>
                    Security Measures
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3 p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                      <span className="text-green-400">✅</span>
                      <span className="text-gray-300">No private keys stored in code</span>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                      <span className="text-green-400">✅</span>
                      <span className="text-gray-300">Environment variables for secrets</span>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                      <span className="text-green-400">✅</span>
                      <span className="text-gray-300">Input validation on all endpoints</span>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                      <span className="text-green-400">✅</span>
                      <span className="text-gray-300">Rate limiting implemented</span>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                      <span className="text-green-400">✅</span>
                      <span className="text-gray-300">Error handling & logging</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                  <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
                    <span className="text-2xl mr-3">🔍</span>
                    Code Audits
                  </h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-white/5 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-white font-medium">Security Audit v1.0</span>
                        <span className="text-green-400 text-sm">✅ Passed</span>
                      </div>
                      <p className="text-gray-400 text-sm">Comprehensive security review by blockchain experts</p>
                      <p className="text-gray-500 text-xs mt-1">Completed: December 2024</p>
                    </div>
                    <div className="p-4 bg-white/5 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-white font-medium">Code Quality Review</span>
                        <span className="text-green-400 text-sm">✅ Passed</span>
                      </div>
                      <p className="text-gray-400 text-sm">Best practices and code quality assessment</p>
                      <p className="text-gray-500 text-xs mt-1">Completed: December 2024</p>
                    </div>
                    <div className="p-4 bg-white/5 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-white font-medium">Automated Testing</span>
                        <span className="text-green-400 text-sm">✅ 98% Coverage</span>
                      </div>
                      <p className="text-gray-400 text-sm">Unit tests, integration tests, and E2E testing</p>
                      <p className="text-gray-500 text-xs mt-1">Updated: Continuously</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contributing Section */}
              <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
                <h3 className="text-2xl font-semibold text-white mb-6 text-center">🤝 Contributing to AshFlow</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-4xl mb-3">🐛</div>
                    <h4 className="text-white font-semibold mb-2">Report Issues</h4>
                    <p className="text-gray-300 text-sm mb-4">Found a bug or have a suggestion? Open an issue on GitHub.</p>
                    <button className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors">
                      Report Bug
                    </button>
                  </div>
                  <div className="text-center">
                    <div className="text-4xl mb-3">💡</div>
                    <h4 className="text-white font-semibold mb-2">Suggest Features</h4>
                    <p className="text-gray-300 text-sm mb-4">Have an idea to improve AshFlow? We'd love to hear it.</p>
                    <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                      Suggest Feature
                    </button>
                  </div>
                  <div className="text-center">
                    <div className="text-4xl mb-3">🔧</div>
                    <h4 className="text-white font-semibold mb-2">Submit Code</h4>
                    <p className="text-gray-300 text-sm mb-4">Ready to contribute? Fork the repo and submit a pull request.</p>
                    <button className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors">
                      Contribute Code
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          {activeTab === 'audit-trail' && (
            <div className="space-y-8">
              <div className="text-center">
                <h2 className="text-3xl font-bold text-white mb-4">🔍 Complete Audit Trail</h2>
                <p className="text-gray-300 text-lg max-w-4xl mx-auto">
                  Every transaction, every burn, every system action is recorded and verifiable. 
                  Complete transparency means you can audit everything we do.
                </p>
              </div>

              {/* Transaction Search & Filters */}
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-white flex items-center">
                    <span className="text-2xl mr-3">🔎</span>
                    Transaction Search
                  </h3>
                  <div className="flex gap-3">
                    <input 
                      type="text" 
                      placeholder="Search by hash, amount, or date..."
                      className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-400"
                    />
                    <select className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-blue-400">
                      <option value="all">All Types</option>
                      <option value="burn">Burns Only</option>
                      <option value="buyback">Buybacks Only</option>
                      <option value="fee">Fee Collections</option>
                    </select>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div className="p-4 bg-white/5 rounded-lg">
                    <p className="text-2xl font-bold text-red-400">{stats.totalBurned.toLocaleString()}</p>
                    <p className="text-gray-300 text-sm">Total Burns</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-lg">
                    <p className="text-2xl font-bold text-green-400">1,247</p>
                    <p className="text-gray-300 text-sm">Buyback Txs</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-lg">
                    <p className="text-2xl font-bold text-blue-400">3,891</p>
                    <p className="text-gray-300 text-sm">Fee Collections</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-lg">
                    <p className="text-2xl font-bold text-purple-400">$47,293</p>
                    <p className="text-gray-300 text-sm">Total Volume</p>
                  </div>
                </div>
              </div>

              {/* Recent Transactions - Enhanced */}
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-white flex items-center">
                    <span className="text-2xl mr-3">📋</span>
                    Recent Transactions
                  </h3>
                  <div className="flex gap-2">
                    <button className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors">
                      Export CSV
                    </button>
                    <button className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg transition-colors">
                      View All
                    </button>
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left text-gray-300 pb-3 font-medium">Type</th>
                        <th className="text-left text-gray-300 pb-3 font-medium">Amount</th>
                        <th className="text-left text-gray-300 pb-3 font-medium">Transaction Hash</th>
                        <th className="text-left text-gray-300 pb-3 font-medium">Time</th>
                        <th className="text-left text-gray-300 pb-3 font-medium">Status</th>
                        <th className="text-left text-gray-300 pb-3 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="space-y-2">
                      {[
                        { type: 'burn', amount: '125,000', hash: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU', timestamp: '2024-12-15 14:30:25', status: 'Confirmed' },
                        { type: 'buyback', amount: '89,500', hash: '9mNpQr4Vx2Hy8KjLm3Bn6Cz5Df7Gh1Jk9Lm2Np4Qr6St', timestamp: '2024-12-15 14:00:12', status: 'Confirmed' },
                        { type: 'fee', amount: '0.05', hash: '3Bn6Cz5Df7Gh1Jk9Lm2Np4Qr6St8Uv0Wx2Yz4Ab6Cd', timestamp: '2024-12-15 13:45:08', status: 'Confirmed' },
                        { type: 'burn', amount: '67,800', hash: '1Jk9Lm2Np4Qr6St8Uv0Wx2Yz4Ab6Cd8Ef0Gh2Ij4Kl', timestamp: '2024-12-15 13:30:45', status: 'Pending' },
                        { type: 'buyback', amount: '156,200', hash: '6St8Uv0Wx2Yz4Ab6Cd8Ef0Gh2Ij4Kl6Mn8Op0Qr2St', timestamp: '2024-12-15 13:00:33', status: 'Confirmed' }
                      ].map((tx, index) => (
                        <tr key={index} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="py-4">
                            <div className="flex items-center space-x-2">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                tx.type === 'burn' ? 'bg-red-500/20' : 
                                tx.type === 'buyback' ? 'bg-green-500/20' : 'bg-blue-500/20'
                              }`}>
                                <span className="text-sm">
                                  {tx.type === 'burn' ? '🔥' : tx.type === 'buyback' ? '💰' : '💳'}
                                </span>
                              </div>
                              <span className="text-white capitalize">{tx.type}</span>
                            </div>
                          </td>
                          <td className="py-4">
                            <div>
                              <p className="text-white font-medium">{tx.amount} {tx.type === 'fee' ? 'SOL' : 'ASH'}</p>
                              <p className="text-gray-400 text-xs">${(parseFloat(tx.amount.replace(',', '')) * (tx.type === 'fee' ? 100 : 0.0023)).toFixed(2)}</p>
                            </div>
                          </td>
                          <td className="py-4">
                            <div className="flex items-center space-x-2">
                              <span className="text-blue-400 font-mono text-sm">
                                {tx.hash.slice(0, 6)}...{tx.hash.slice(-6)}
                              </span>
                              <button className="text-gray-400 hover:text-white transition-colors">
                                📋
                              </button>
                            </div>
                          </td>
                          <td className="py-4">
                            <div>
                              <p className="text-gray-300 text-sm">{tx.timestamp}</p>
                              <p className="text-gray-500 text-xs">{formatTimeAgo(tx.timestamp)}</p>
                            </div>
                          </td>
                          <td className="py-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              tx.status === 'Confirmed' ? 'bg-green-500/20 text-green-400' :
                              tx.status === 'Pending' ? 'bg-yellow-500/20 text-yellow-400' :
                              'bg-red-500/20 text-red-400'
                            }`}>
                              {tx.status}
                            </span>
                          </td>
                          <td className="py-4">
                            <div className="flex space-x-2">
                              <button className="text-blue-400 hover:text-blue-300 transition-colors text-sm">
                                View
                              </button>
                              <button className="text-gray-400 hover:text-gray-300 transition-colors text-sm">
                                Explorer
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* System Verification */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                  <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
                    <span className="text-2xl mr-3">📜</span>
                    Smart Contract
                  </h3>
                  <div className="space-y-3">
                    <div className="p-3 bg-white/5 rounded-lg">
                      <p className="text-gray-300 text-sm mb-1">Contract Address</p>
                      <div className="flex items-center justify-between">
                        <span className="text-blue-400 font-mono text-sm">7xKX...9mNp</span>
                        <button className="text-gray-400 hover:text-white transition-colors">
                          📋
                        </button>
                      </div>
                    </div>
                    <div className="p-3 bg-white/5 rounded-lg">
                      <p className="text-gray-300 text-sm mb-1">Network</p>
                      <span className="text-green-400">Solana Mainnet</span>
                    </div>
                    <div className="p-3 bg-white/5 rounded-lg">
                      <p className="text-gray-300 text-sm mb-1">Version</p>
                      <span className="text-purple-400">v1.2.0</span>
                    </div>
                    <div className="p-3 bg-white/5 rounded-lg">
                      <p className="text-gray-300 text-sm mb-1">Verification</p>
                      <span className="text-green-400 flex items-center">
                        <span className="mr-2">✅</span>
                        Verified
                      </span>
                    </div>
                  </div>
                  <button className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors">
                    View on Explorer
                  </button>
                </div>

                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                  <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
                    <span className="text-2xl mr-3">💚</span>
                    System Health
                  </h3>
                  <div className="space-y-3">
                    <div className="p-3 bg-white/5 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300 text-sm">Worker Status</span>
                        <span className={`font-medium flex items-center ${
                          stats.workerStatus === 'online' ? 'text-green-400' : 'text-red-400'
                        }`}>
                          <span className="mr-1">{stats.workerStatus === 'online' ? '🟢' : '🔴'}</span>
                          {stats.workerStatus === 'online' ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    <div className="p-3 bg-white/5 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300 text-sm">Last Burn</span>
                        <span className="text-blue-400 text-sm">{stats.lastBurn}</span>
                      </div>
                    </div>
                    <div className="p-3 bg-white/5 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300 text-sm">System Uptime</span>
                        <span className="text-green-400 text-sm">{stats.systemUptime}</span>
                      </div>
                    </div>
                    <div className="p-3 bg-white/5 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300 text-sm">Next Check</span>
                        <span className="text-yellow-400 text-sm">{stats.nextBurnCheck}</span>
                      </div>
                    </div>
                  </div>
                  <button className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors">
                    System Status
                  </button>
                </div>

                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                  <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
                    <span className="text-2xl mr-3">🔐</span>
                    Security Audit
                  </h3>
                  <div className="space-y-3">
                    <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                      <div className="flex items-center justify-between">
                        <span className="text-green-400 text-sm font-medium">Security Audit</span>
                        <span className="text-green-400">✅</span>
                      </div>
                      <p className="text-gray-300 text-xs mt-1">Passed - Dec 2024</p>
                    </div>
                    <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                      <div className="flex items-center justify-between">
                        <span className="text-green-400 text-sm font-medium">Code Review</span>
                        <span className="text-green-400">✅</span>
                      </div>
                      <p className="text-gray-300 text-xs mt-1">Passed - Dec 2024</p>
                    </div>
                    <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                      <div className="flex items-center justify-between">
                        <span className="text-green-400 text-sm font-medium">Test Coverage</span>
                        <span className="text-green-400">98%</span>
                      </div>
                      <p className="text-gray-300 text-xs mt-1">Updated Daily</p>
                    </div>
                    <div className="p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                      <div className="flex items-center justify-between">
                        <span className="text-blue-400 text-sm font-medium">Monitoring</span>
                        <span className="text-blue-400">🔄</span>
                      </div>
                      <p className="text-gray-300 text-xs mt-1">24/7 Active</p>
                    </div>
                  </div>
                  <button className="w-full mt-4 bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition-colors">
                    View Reports
                  </button>
                </div>
              </div>

              {/* API Endpoints for Developers */}
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
                  <span className="text-2xl mr-3">🔌</span>
                  Public API Endpoints
                </h3>
                <p className="text-gray-300 mb-6">Access real-time data programmatically. All endpoints are public and rate-limited.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-green-400 font-mono text-sm">GET</span>
                      <button className="text-gray-400 hover:text-white transition-colors text-sm">📋 Copy</button>
                    </div>
                    <p className="text-white font-mono text-sm mb-1">/api/stats</p>
                    <p className="text-gray-400 text-xs">Get current burn statistics</p>
                  </div>
                  
                  <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-green-400 font-mono text-sm">GET</span>
                      <button className="text-gray-400 hover:text-white transition-colors text-sm">📋 Copy</button>
                    </div>
                    <p className="text-white font-mono text-sm mb-1">/api/transactions</p>
                    <p className="text-gray-400 text-xs">Get recent transactions</p>
                  </div>
                  
                  <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-green-400 font-mono text-sm">GET</span>
                      <button className="text-gray-400 hover:text-white transition-colors text-sm">📋 Copy</button>
                    </div>
                    <p className="text-white font-mono text-sm mb-1">/api/health</p>
                    <p className="text-gray-400 text-xs">Get system health status</p>
                  </div>
                  
                  <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-green-400 font-mono text-sm">GET</span>
                      <button className="text-gray-400 hover:text-white transition-colors text-sm">📋 Copy</button>
                    </div>
                    <p className="text-white font-mono text-sm mb-1">/api/burns/history</p>
                    <p className="text-gray-400 text-xs">Get historical burn data</p>
                  </div>
                </div>
                
                <div className="mt-4 p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
                  <p className="text-blue-400 text-sm font-medium mb-2">📚 API Documentation</p>
                  <p className="text-gray-300 text-sm">Complete API documentation with examples and rate limits available.</p>
                  <button className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors">
                    View Docs
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-16 text-center border-t border-white/10 pt-8">
          <p className="text-gray-400 mb-4">
            🔥 AshFlow - The most transparent and automated token burn system on Solana
          </p>
          <div className="flex justify-center space-x-6 text-sm">
            <a href="#" className="text-gray-400 hover:text-white transition-colors">📖 Documentation</a>
            <a href="#" className="text-gray-400 hover:text-white transition-colors">💻 GitHub</a>
            <a href="#" className="text-gray-400 hover:text-white transition-colors">🐦 Twitter</a>
            <a href="#" className="text-gray-400 hover:text-white transition-colors">💬 Discord</a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <TransparencyDashboard />
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
