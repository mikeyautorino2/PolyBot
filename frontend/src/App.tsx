import React from 'react';
import { WagmiProvider } from 'wagmi';
import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { config } from './config/wagmi';
import { WalletConnection } from './components/WalletConnection';
import { BotManager } from './components/BotManager';
import { usePolybotCore } from './hooks/usePolybotCore';

import '@rainbow-me/rainbowkit/styles.css';
import './App.css';

const queryClient = new QueryClient();

// Contract Info Component
const ContractInfo: React.FC = () => {
  const { contractAddress, chainId, version, owner, totalBots, paused, isLoading } = usePolybotCore();

  if (isLoading) return <div>Loading contract info...</div>;

  return (
    <div className="contract-info">
      <h2>Contract Information</h2>
      <div className="info-grid">
        <div className="info-item">
          <strong>Chain ID:</strong> {chainId}
        </div>
        <div className="info-item">
          <strong>Contract:</strong> {contractAddress || 'Not deployed on this network'}
        </div>
        <div className="info-item">
          <strong>Version:</strong> {version?.toString() || 'N/A'}
        </div>
        <div className="info-item">
          <strong>Owner:</strong> {owner || 'N/A'}
        </div>
        <div className="info-item">
          <strong>Total Bots:</strong> {totalBots?.toString() || 'N/A'}
        </div>
        <div className="info-item">
          <strong>Status:</strong> {paused ? '⏸️ Paused' : '▶️ Active'}
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <div className="App">
            <header className="App-header">
              <h1>🤖 Polybot</h1>
              <p>Decentralized Bot Management System</p>
              <WalletConnection />
            </header>

            <main>
              <ContractInfo />
              <BotManager />
            </main>

            <footer>
              <p>Built with React, Wagmi, and RainbowKit</p>
            </footer>
          </div>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export default App;