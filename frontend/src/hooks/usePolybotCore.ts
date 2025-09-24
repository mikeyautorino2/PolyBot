import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { useChainId } from 'wagmi';
import { getContractAddress } from '../config/wagmi';

// Contract ABI - Generated from typechain or manually defined
const POLYBOT_CORE_ABI = [
  // Read functions
  'function VERSION() view returns (uint256)',
  'function owner() view returns (address)',
  'function totalBots() view returns (uint256)',
  'function bots(uint256 botId) view returns (tuple(string name, address creator, uint256 createdAt, bool isActive, uint256 configHash))',
  'function getUserBots(address user) view returns (uint256[])',
  'function getUserBotCount(address user) view returns (uint256)',
  'function getBotInfo(uint256 botId) view returns (tuple(string name, address creator, uint256 createdAt, bool isActive, uint256 configHash))',
  'function paused() view returns (bool)',

  // Write functions
  'function createBot(string name, uint256 configHash) returns (uint256)',
  'function updateBotConfig(uint256 botId, uint256 newConfigHash)',
  'function toggleBotStatus(uint256 botId)',
  'function setBotStatus(uint256 botId, bool isActive)',
  'function pause()',
  'function unpause()',
  'function emergencyWithdraw()',

  // Events
  'event BotCreated(uint256 indexed botId, address indexed creator, string name, uint256 timestamp)',
  'event BotUpdated(uint256 indexed botId, address indexed updater, uint256 newConfigHash, uint256 timestamp)',
  'event BotStatusChanged(uint256 indexed botId, address indexed changer, bool isActive, uint256 timestamp)',
] as const;

export interface BotInfo {
  name: string;
  creator: string;
  createdAt: bigint;
  isActive: boolean;
  configHash: bigint;
}

export function usePolybotCore() {
  const chainId = useChainId();
  const contractAddress = getContractAddress(chainId);

  // Read hooks
  const useContractRead = (functionName: string, args?: any[]) =>
    useReadContract({
      address: contractAddress as `0x${string}`,
      abi: POLYBOT_CORE_ABI,
      functionName,
      args,
      query: {
        enabled: !!contractAddress,
      },
    });

  // Write hook
  const { writeContract, data: hash, error, isPending } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  // Contract read functions
  const version = useContractRead('VERSION');
  const owner = useContractRead('owner');
  const totalBots = useContractRead('totalBots');
  const paused = useContractRead('paused');

  // Helper functions
  const getBotInfo = (botId: number) =>
    useContractRead('getBotInfo', [BigInt(botId)]);

  const getUserBots = (userAddress: string) =>
    useContractRead('getUserBots', [userAddress]);

  const getUserBotCount = (userAddress: string) =>
    useContractRead('getUserBotCount', [userAddress]);

  // Write functions
  const createBot = (name: string, configHash: bigint) => {
    if (!contractAddress) throw new Error('Contract not deployed on this network');

    writeContract({
      address: contractAddress as `0x${string}`,
      abi: POLYBOT_CORE_ABI,
      functionName: 'createBot',
      args: [name, configHash],
    });
  };

  const updateBotConfig = (botId: bigint, newConfigHash: bigint) => {
    if (!contractAddress) throw new Error('Contract not deployed on this network');

    writeContract({
      address: contractAddress as `0x${string}`,
      abi: POLYBOT_CORE_ABI,
      functionName: 'updateBotConfig',
      args: [botId, newConfigHash],
    });
  };

  const toggleBotStatus = (botId: bigint) => {
    if (!contractAddress) throw new Error('Contract not deployed on this network');

    writeContract({
      address: contractAddress as `0x${string}`,
      abi: POLYBOT_CORE_ABI,
      functionName: 'toggleBotStatus',
      args: [botId],
    });
  };

  const setBotStatus = (botId: bigint, isActive: boolean) => {
    if (!contractAddress) throw new Error('Contract not deployed on this network');

    writeContract({
      address: contractAddress as `0x${string}`,
      abi: POLYBOT_CORE_ABI,
      functionName: 'setBotStatus',
      args: [botId, isActive],
    });
  };

  return {
    // Contract info
    contractAddress,
    chainId,

    // Read data
    version: version.data as bigint | undefined,
    owner: owner.data as string | undefined,
    totalBots: totalBots.data as bigint | undefined,
    paused: paused.data as boolean | undefined,

    // Read functions
    getBotInfo,
    getUserBots,
    getUserBotCount,

    // Write functions
    createBot,
    updateBotConfig,
    toggleBotStatus,
    setBotStatus,

    // Transaction state
    hash,
    error,
    isPending,
    isConfirming,
    isConfirmed,

    // Loading states
    isLoading: version.isLoading || owner.isLoading || totalBots.isLoading,
    isError: version.error || owner.error || totalBots.error,
  };
}