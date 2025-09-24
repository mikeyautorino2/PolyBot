# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Polybot is a Solidity smart contract development project built with Hardhat. The project is set up for developing, testing, and deploying smart contracts on Ethereum and compatible networks.

## Development Commands

### Core Development
- `npm run compile` - Compile Solidity contracts
- `npm test` - Run complete test suite (46 tests)
- `npm run test:unit` - Run basic unit tests
- `npm run test:advanced` - Run advanced edge case and security tests
- `npm run test:integration` - Run integration tests
- `npm run test:performance` - Run performance and scalability tests
- `npm run coverage` - Generate test coverage report (100% statement coverage)
- `npm run clean` - Clean build artifacts

### Local Development
- `npm run node` - Start local Hardhat network
- `npm run deploy:local` - Deploy contracts to local network

### Network Deployment
- `npm run deploy:sepolia` - Deploy contracts to Sepolia testnet

## Project Structure

- `contracts/` - Solidity smart contracts
- `test/` - Test files (JavaScript/TypeScript)
- `ignition/modules/` - Deployment modules
- `scripts/` - Utility scripts
- `hardhat.config.js` - Hardhat configuration

## Development Setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and configure environment variables
3. Compile contracts: `npm run compile`
4. Run tests: `npm test`

## Key Dependencies

- **Hardhat**: Development framework with toolbox plugins
- **OpenZeppelin**: Battle-tested smart contract library
- **Solidity**: Version 0.8.30 with optimizer enabled

## Environment Configuration

Configure `.env` file with:
- `PRIVATE_KEY` - Deployment private key
- `SEPOLIA_URL` - Sepolia RPC endpoint
- `MAINNET_URL` - Mainnet RPC endpoint
- `ETHERSCAN_API_KEY` - For contract verification

## Testing Infrastructure

The project includes comprehensive testing with 46 tests across 4 test suites:

### Test Coverage
- **100% Statement Coverage** - All code paths tested
- **85% Branch Coverage** - Most conditional logic covered
- **Gas Usage Analysis** - Performance metrics for all operations
- **Security Testing** - Access control and edge case validation

### Test Categories
1. **Unit Tests** (`PolybotCore.test.js`) - Basic contract functionality
2. **Advanced Tests** (`PolybotCore.advanced.test.js`) - Edge cases and security
3. **Integration Tests** (`PolybotCore.integration.test.js`) - Complete workflows
4. **Performance Tests** (`PolybotCore.performance.test.js`) - Scalability and gas optimization

### Key Test Scenarios
- Bot creation, management, and lifecycle
- Access control and permissions
- Emergency scenarios and pausable functionality
- Large-scale operations (200+ bots)
- Concurrent operations and race conditions
- Gas optimization and performance benchmarks

## Continuous Integration

GitHub Actions workflow (`.github/workflows/ci.yml`) provides:
- Multi-version Node.js testing (18.x, 20.x)
- Automated test execution
- Security audit checks
- Test coverage reporting
- Build and deployment validation

## Deployment & Integration

### Multi-Network Support
- **Local Development**: Hardhat network (Chain ID: 31337)
- **Testnets**: Sepolia, Goerli
- **Mainnets**: Ethereum, Polygon, Arbitrum
- **Automated Verification**: Etherscan, Polygonscan, Arbiscan integration

### Deployment Commands
- `npm run deploy:local` - Deploy to local Hardhat network
- `npm run deploy:sepolia` - Deploy to Sepolia testnet with verification
- `npm run deploy:mainnet` - Deploy to Ethereum mainnet with verification
- `npm run deploy:polygon` - Deploy to Polygon with verification
- `npm run verify` - Verify deployed contract on block explorers

### Frontend Integration
Complete React TypeScript frontend in `frontend/` directory:
- **Tech Stack**: React 18, Vite, TypeScript, Wagmi v2, RainbowKit
- **Wallet Support**: MetaMask, WalletConnect, and 100+ wallets via RainbowKit
- **Multi-chain**: Supports all configured networks
- **Real-time**: Live contract data with automatic updates
- **Type Safety**: Full TypeScript integration with generated contract types

### Contract Integration Features
- **Web3 Hooks**: Custom `usePolybotCore` hook for contract interactions
- **Wallet Connection**: One-click wallet connection with network switching
- **Bot Management**: Create, update, and manage bots through web interface
- **Real-time Updates**: Automatic contract state synchronization
- **Error Handling**: Comprehensive error handling and user feedback
- **Gas Optimization**: Efficient transaction batching and gas estimation

### Development Workflow
1. `npm run compile` - Compile contracts and generate TypeScript types
2. `npm run node` - Start local development network
3. `npm run deploy:local` - Deploy to local network
4. `npx hardhat run scripts/test-deployment.js --network localhost` - Validate deployment
5. Frontend development with live contract integration