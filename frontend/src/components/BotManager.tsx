import React, { useState } from 'react';
import { useAccount } from 'wagmi';
import { usePolybotCore } from '../hooks/usePolybotCore';

export const BotManager: React.FC = () => {
  const { address, isConnected } = useAccount();
  const {
    totalBots,
    getUserBots,
    getUserBotCount,
    getBotInfo,
    createBot,
    toggleBotStatus,
    updateBotConfig,
    isPending,
    isConfirming,
    isConfirmed,
    hash,
    error,
  } = usePolybotCore();

  const [newBotName, setNewBotName] = useState('');
  const [newBotConfig, setNewBotConfig] = useState('');
  const [selectedBotId, setSelectedBotId] = useState<string>('');
  const [updateConfig, setUpdateConfig] = useState('');

  const userBots = getUserBots(address || '');
  const userBotCount = getUserBotCount(address || '');

  const handleCreateBot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBotName.trim() || !newBotConfig.trim()) return;

    try {
      const configHash = BigInt(newBotConfig);
      createBot(newBotName.trim(), configHash);
      setNewBotName('');
      setNewBotConfig('');
    } catch (err) {
      console.error('Invalid config hash:', err);
    }
  };

  const handleToggleBot = () => {
    if (!selectedBotId) return;
    toggleBotStatus(BigInt(selectedBotId));
  };

  const handleUpdateConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBotId || !updateConfig.trim()) return;

    try {
      const configHash = BigInt(updateConfig);
      updateBotConfig(BigInt(selectedBotId), configHash);
      setUpdateConfig('');
    } catch (err) {
      console.error('Invalid config hash:', err);
    }
  };

  if (!isConnected) {
    return (
      <div className="bot-manager">
        <h2>Bot Management</h2>
        <p>Please connect your wallet to manage bots.</p>
      </div>
    );
  }

  return (
    <div className="bot-manager">
      <h2>Bot Management</h2>

      <div className="stats">
        <p>Total Bots in System: {totalBots?.toString() || 'Loading...'}</p>
        <p>Your Bots: {userBotCount?.data?.toString() || 'Loading...'}</p>
      </div>

      {/* Create Bot Form */}
      <div className="create-bot">
        <h3>Create New Bot</h3>
        <form onSubmit={handleCreateBot}>
          <div>
            <label htmlFor="bot-name">Bot Name:</label>
            <input
              id="bot-name"
              type="text"
              value={newBotName}
              onChange={(e) => setNewBotName(e.target.value)}
              maxLength={50}
              placeholder="Enter bot name (max 50 chars)"
              required
            />
          </div>
          <div>
            <label htmlFor="bot-config">Config Hash:</label>
            <input
              id="bot-config"
              type="text"
              value={newBotConfig}
              onChange={(e) => setNewBotConfig(e.target.value)}
              placeholder="Enter config hash (number)"
              required
            />
          </div>
          <button type="submit" disabled={isPending || isConfirming}>
            {isPending ? 'Creating...' : isConfirming ? 'Confirming...' : 'Create Bot'}
          </button>
        </form>
      </div>

      {/* User's Bots */}
      <div className="user-bots">
        <h3>Your Bots</h3>
        {userBots.data && userBots.data.length > 0 ? (
          <div className="bot-list">
            {userBots.data.map((botId: bigint) => (
              <BotCard key={botId.toString()} botId={Number(botId)} />
            ))}
          </div>
        ) : (
          <p>You have no bots yet. Create your first bot above!</p>
        )}
      </div>

      {/* Bot Management Controls */}
      <div className="bot-controls">
        <h3>Manage Existing Bot</h3>

        <div>
          <label htmlFor="bot-select">Select Bot ID:</label>
          <input
            id="bot-select"
            type="text"
            value={selectedBotId}
            onChange={(e) => setSelectedBotId(e.target.value)}
            placeholder="Enter bot ID"
          />
        </div>

        <button onClick={handleToggleBot} disabled={!selectedBotId || isPending}>
          Toggle Bot Status
        </button>

        <form onSubmit={handleUpdateConfig}>
          <div>
            <label htmlFor="update-config">New Config Hash:</label>
            <input
              id="update-config"
              type="text"
              value={updateConfig}
              onChange={(e) => setUpdateConfig(e.target.value)}
              placeholder="Enter new config hash"
            />
          </div>
          <button type="submit" disabled={!selectedBotId || !updateConfig || isPending}>
            Update Config
          </button>
        </form>
      </div>

      {/* Transaction Status */}
      {(isPending || isConfirming || isConfirmed || error) && (
        <div className="transaction-status">
          <h4>Transaction Status</h4>
          {isPending && <p>Transaction pending...</p>}
          {isConfirming && <p>Waiting for confirmation...</p>}
          {isConfirmed && (
            <div>
              <p>✅ Transaction confirmed!</p>
              {hash && (
                <p>
                  Hash: <code>{hash}</code>
                </p>
              )}
            </div>
          )}
          {error && (
            <div>
              <p>❌ Error: {error.message}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Individual Bot Card Component
const BotCard: React.FC<{ botId: number }> = ({ botId }) => {
  const { getBotInfo } = usePolybotCore();
  const botInfo = getBotInfo(botId);

  if (botInfo.isLoading) return <div>Loading bot {botId}...</div>;
  if (botInfo.error) return <div>Error loading bot {botId}</div>;

  const bot = botInfo.data as any;

  return (
    <div className="bot-card">
      <h4>Bot #{botId}</h4>
      <p><strong>Name:</strong> {bot?.name}</p>
      <p><strong>Status:</strong> {bot?.isActive ? '🟢 Active' : '🔴 Inactive'}</p>
      <p><strong>Config Hash:</strong> {bot?.configHash?.toString()}</p>
      <p><strong>Created:</strong> {new Date(Number(bot?.createdAt) * 1000).toLocaleDateString()}</p>
    </div>
  );
};