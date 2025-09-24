import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import {
  arbitrum,
  base,
  mainnet,
  polygon,
  sepolia,
  goerli,
  hardhat
} from 'wagmi/chains';

// Define local hardhat chain
const localhost = {
  ...hardhat,
  name: 'Hardhat',
  id: 31337,
  network: 'hardhat',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: {
    default: { http: ['http://127.0.0.1:8545'] },
    public: { http: ['http://127.0.0.1:8545'] },
  },
} as const;

export const config = getDefaultConfig({
  appName: 'Polybot',
  projectId: 'YOUR_WALLET_CONNECT_PROJECT_ID', // Get from WalletConnect
  chains: [
    mainnet,
    polygon,
    arbitrum,
    base,
    sepolia,
    goerli,
    localhost,
  ],
  ssr: false,
});

// Contract addresses per network
export const CONTRACT_ADDRESSES = {
  [mainnet.id]: '0x...',  // To be filled after mainnet deployment
  [polygon.id]: '0x...',  // To be filled after polygon deployment
  [arbitrum.id]: '0x...',  // To be filled after arbitrum deployment
  [base.id]: '0x...',     // To be filled after base deployment
  [sepolia.id]: '0x...',  // To be filled after sepolia deployment
  [goerli.id]: '0x...',   // To be filled after goerli deployment
  [localhost.id]: '0x5FbDB2315678afecb367f032d93F642f64180aa3',  // Default hardhat deployment
} as const;

// Get contract address for current chain
export function getContractAddress(chainId: number): string | undefined {
  return CONTRACT_ADDRESSES[chainId as keyof typeof CONTRACT_ADDRESSES];
}

// Network configuration
export const SUPPORTED_CHAINS = [
  mainnet,
  polygon,
  arbitrum,
  base,
  sepolia,
  goerli,
  localhost,
];

export const TESTNET_CHAINS = [sepolia, goerli, localhost];
export const MAINNET_CHAINS = [mainnet, polygon, arbitrum, base];