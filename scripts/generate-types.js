const fs = require('fs');
const path = require('path');

// Read the ABI from the compiled contract
const artifactPath = path.join(__dirname, '../artifacts/contracts/PolybotCore.sol/PolybotCore.json');

if (!fs.existsSync(artifactPath)) {
  console.error('Contract artifact not found. Please compile contracts first.');
  process.exit(1);
}

const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
const abi = artifact.abi;
const bytecode = artifact.bytecode;

// Generate TypeScript interface
const generateTypeScript = () => {
  const interfaceContent = `
// Generated TypeScript types for PolybotCore contract
export interface BotInfo {
  name: string;
  creator: string;
  createdAt: bigint;
  isActive: boolean;
  configHash: bigint;
}

export interface PolybotCoreEvents {
  BotCreated: {
    botId: bigint;
    creator: string;
    name: string;
    timestamp: bigint;
  };
  BotUpdated: {
    botId: bigint;
    updater: string;
    newConfigHash: bigint;
    timestamp: bigint;
  };
  BotStatusChanged: {
    botId: bigint;
    changer: string;
    isActive: boolean;
    timestamp: bigint;
  };
}

export const POLYBOT_CORE_ABI = ${JSON.stringify(abi, null, 2)} as const;

export const POLYBOT_CORE_BYTECODE = "${bytecode}";

// Contract function types
export interface PolybotCoreContract {
  // Read functions
  VERSION(): Promise<bigint>;
  owner(): Promise<string>;
  totalBots(): Promise<bigint>;
  paused(): Promise<boolean>;
  bots(botId: bigint): Promise<BotInfo>;
  getUserBots(user: string): Promise<bigint[]>;
  getUserBotCount(user: string): Promise<bigint>;
  getBotInfo(botId: bigint): Promise<BotInfo>;

  // Write functions
  createBot(name: string, configHash: bigint): Promise<void>;
  updateBotConfig(botId: bigint, newConfigHash: bigint): Promise<void>;
  toggleBotStatus(botId: bigint): Promise<void>;
  setBotStatus(botId: bigint, isActive: boolean): Promise<void>;
  pause(): Promise<void>;
  unpause(): Promise<void>;
  emergencyWithdraw(): Promise<void>;
  transferOwnership(newOwner: string): Promise<void>;
}

export type PolybotCoreError =
  | 'BotNotFound'
  | 'UnauthorizedAccess'
  | 'InvalidBotName'
  | 'BotAlreadyInState'
  | 'EnforcedPause'
  | 'OwnableUnauthorizedAccount';
`;

  return interfaceContent;
};

// Create types directory
const typesDir = path.join(__dirname, '../typechain-types');
if (!fs.existsSync(typesDir)) {
  fs.mkdirSync(typesDir, { recursive: true });
}

// Write TypeScript types
const typesContent = generateTypeScript();
fs.writeFileSync(path.join(typesDir, 'index.ts'), typesContent);

// Write ABI as separate JSON file for easier import
fs.writeFileSync(
  path.join(typesDir, 'PolybotCore.json'),
  JSON.stringify({ abi, bytecode }, null, 2)
);

console.log('✅ TypeScript types generated successfully!');
console.log('Files created:');
console.log('  - typechain-types/index.ts');
console.log('  - typechain-types/PolybotCore.json');