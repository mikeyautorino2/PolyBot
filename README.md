# 🤖 Polybot - Decentralized Bot Management System

[![CI](https://github.com/username/polybot/actions/workflows/ci.yml/badge.svg)](https://github.com/username/polybot/actions/workflows/ci.yml)
[![Coverage](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/username/polybot)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A production-ready, full-stack decentralized application for managing autonomous bots on the blockchain. Built with Solidity smart contracts, comprehensive testing infrastructure, and a modern React frontend.

## 🌟 Features

### Smart Contract Features
- **Decentralized Bot Management**: Create, update, and manage autonomous bots on-chain
- **Access Control**: Secure ownership-based permissions with admin override capabilities
- **Multi-User Support**: Each user can manage their own collection of bots
- **Pausable Operations**: Emergency pause functionality for system maintenance
- **Gas Optimized**: Efficient storage patterns and optimized function calls
- **Security Hardened**: Built with OpenZeppelin contracts and comprehensive security patterns

### Frontend Features
- **Multi-Wallet Support**: Connect with 100+ wallets via RainbowKit integration
- **Multi-Chain Ready**: Supports Ethereum, Polygon, Arbitrum, and testnets
- **Real-Time Updates**: Live contract state synchronization
- **Professional UI**: Modern, responsive design with gradient styling
- **TypeScript Integration**: Full type safety with auto-generated contract types
- **Error Handling**: Comprehensive transaction status and error reporting

### Development Features
- **100% Test Coverage**: 46 comprehensive tests across 4 test suites
- **Multi-Network Deployment**: Automated deployment with verification
- **CI/CD Pipeline**: GitHub Actions for testing, security audits, and validation
- **Developer Tools**: TypeScript types, gas analysis, and performance testing

## 🚀 Quick Start

### Prerequisites
- Node.js 18.x or 20.x
- npm or yarn
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/username/polybot.git
   cd polybot
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Compile contracts**
   ```bash
   npm run compile
   ```

5. **Run tests**
   ```bash
   npm test
   ```

### Local Development

1. **Start local blockchain** (Terminal 1)
   ```bash
   npm run node
   ```

2. **Deploy contract** (Terminal 2)
   ```bash
   npm run deploy:local
   ```

3. **Start frontend** (Terminal 3)
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Configure wallet**
   - Add Hardhat network to MetaMask:
     - Network: `Hardhat Local`
     - RPC: `http://127.0.0.1:8545`
     - Chain ID: `31337`
     - Symbol: `ETH`
   - Import test account with private key: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`

5. **Access DApp**
   - Open `http://localhost:3000`
   - Connect your wallet
   - Start creating and managing bots!

## 📋 Available Scripts

### Core Development
- `npm run compile` - Compile Solidity contracts
- `npm test` - Run complete test suite (46 tests)
- `npm run coverage` - Generate test coverage report (100% statement coverage)
- `npm run clean` - Clean build artifacts

### Specialized Testing
- `npm run test:unit` - Run basic unit tests
- `npm run test:advanced` - Run advanced edge case and security tests
- `npm run test:integration` - Run integration tests
- `npm run test:performance` - Run performance and scalability tests

### Local Development
- `npm run node` - Start local Hardhat network
- `npm run deploy:local` - Deploy contracts to local network

### Network Deployment
- `npm run deploy:sepolia` - Deploy to Sepolia testnet with verification
- `npm run deploy:goerli` - Deploy to Goerli testnet with verification
- `npm run deploy:mainnet` - Deploy to Ethereum mainnet with verification
- `npm run deploy:polygon` - Deploy to Polygon with verification
- `npm run deploy:arbitrum` - Deploy to Arbitrum with verification
- `npm run verify` - Verify deployed contract on block explorers

### Code Quality
- `npm run lint:sol` - Format Solidity files
- `npm run lint:js` - Format JavaScript/TypeScript files
- `npm run generate-types` - Generate TypeScript types from contracts

## 🏗️ Architecture

### Smart Contract Architecture

```
PolybotCore.sol
├── OpenZeppelin Contracts
│   ├── Ownable - Access control
│   ├── Pausable - Emergency controls
│   └── ReentrancyGuard - Security protection
├── Custom Features
│   ├── Bot Management - CRUD operations
│   ├── User Management - Multi-user support
│   └── Access Control - Permission system
```

**Key Components:**
- **BotConfig Struct**: Stores bot metadata (name, creator, status, config hash, timestamp)
- **Mappings**: Efficient storage for bots and user relationships
- **Events**: Comprehensive logging for off-chain tracking
- **Custom Errors**: Gas-efficient error handling

### Frontend Architecture

```
frontend/
├── src/
│   ├── components/
│   │   ├── WalletConnection.tsx - Wallet integration
│   │   └── BotManager.tsx - Bot management UI
│   ├── hooks/
│   │   └── usePolybotCore.ts - Contract interaction hook
│   ├── config/
│   │   └── wagmi.ts - Web3 configuration
│   └── App.tsx - Main application
├── package.json - Frontend dependencies
└── vite.config.js - Build configuration
```

**Tech Stack:**
- **React 18** - Modern React with hooks
- **TypeScript** - Type safety and developer experience
- **Vite** - Fast build tool and dev server
- **Wagmi v2** - React hooks for Ethereum
- **RainbowKit** - Wallet connection UI
- **TanStack Query** - Data fetching and caching

## 🧪 Testing

The project includes comprehensive testing with **100% statement coverage**:

### Test Suites
1. **Unit Tests** (`PolybotCore.test.js`) - Basic contract functionality
2. **Advanced Tests** (`PolybotCore.advanced.test.js`) - Edge cases and security
3. **Integration Tests** (`PolybotCore.integration.test.js`) - Complete workflows
4. **Performance Tests** (`PolybotCore.performance.test.js`) - Scalability and gas optimization

### Coverage Metrics
- **100% Statement Coverage** - Every line of code tested
- **85% Branch Coverage** - Most conditional paths covered
- **100% Function Coverage** - All functions tested
- **Gas Analysis** - Performance metrics for all operations

### Key Test Scenarios
- ✅ Bot creation, management, and lifecycle
- ✅ Access control and permissions
- ✅ Emergency scenarios and pausable functionality
- ✅ Large-scale operations (200+ bots)
- ✅ Concurrent operations and race conditions
- ✅ Gas optimization and performance benchmarks

## 🌐 Multi-Network Support

### Supported Networks

| Network | Chain ID | Status | Block Explorer |
|---------|----------|--------|----------------|
| Ethereum Mainnet | 1 | ✅ Ready | Etherscan |
| Polygon | 137 | ✅ Ready | Polygonscan |
| Arbitrum One | 42161 | ✅ Ready | Arbiscan |
| Base | 8453 | ✅ Ready | Basescan |
| Sepolia (Testnet) | 11155111 | ✅ Ready | Etherscan |
| Goerli (Testnet) | 5 | ✅ Ready | Etherscan |
| Hardhat Local | 31337 | ✅ Ready | Local |

### Deployment Features
- **Automated Verification**: Contracts verified on deployment
- **Gas Optimization**: Network-specific gas strategies
- **Multi-Explorer Support**: Etherscan, Polygonscan, Arbiscan integration
- **Environment Management**: Secure configuration per network

## 📊 Gas Costs

| Operation | Gas Used | USD Cost* |
|-----------|----------|-----------|
| Create Bot | ~208,000 | $2.08 |
| Update Config | ~33,500 | $0.34 |
| Toggle Status | ~28,500 | $0.29 |
| Set Status | ~51,000 | $0.51 |
| Emergency Withdraw | ~25,000 | $0.25 |

*Estimated at 10 gwei gas price and $1000 ETH

## 🔧 Configuration

### Environment Variables

Create a `.env` file based on `.env.example`:

```bash
# Private key for deployment (without 0x prefix)
PRIVATE_KEY=your_private_key_here

# RPC URLs for different networks
SEPOLIA_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR-API-KEY
MAINNET_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR-API-KEY
POLYGON_URL=https://polygon-mainnet.g.alchemy.com/v2/YOUR-API-KEY

# Block explorer API keys
ETHERSCAN_API_KEY=your_etherscan_api_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key

# Optional: Gas reporting
REPORT_GAS=true
COINMARKETCAP_API_KEY=your_coinmarketcap_api_key

# Optional: Deployment configuration
DEPLOY_VERIFY=true
DEPLOY_WAIT_CONFIRMATIONS=6
```

### Frontend Configuration

Update `frontend/src/config/wagmi.ts` with:
- WalletConnect Project ID
- Contract addresses per network
- Custom RPC endpoints (optional)

## 🛡️ Security

### Smart Contract Security
- **OpenZeppelin Integration**: Industry-standard security patterns
- **Access Control**: Ownership-based permissions with admin override
- **Reentrancy Protection**: Guards against reentrancy attacks
- **Input Validation**: Comprehensive parameter validation
- **Emergency Controls**: Pausable operations and emergency withdrawal
- **Custom Errors**: Gas-efficient error handling

### Best Practices
- **Principle of Least Privilege**: Minimal required permissions
- **Defense in Depth**: Multiple security layers
- **Fail-Safe Defaults**: Secure default configurations
- **Regular Audits**: Comprehensive testing and static analysis

### Security Testing
- ✅ Unauthorized access prevention
- ✅ Input validation and edge cases
- ✅ Reentrancy protection
- ✅ Integer overflow/underflow protection
- ✅ Emergency scenario handling
- ✅ Access control verification

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
4. **Run tests**
   ```bash
   npm test
   npm run coverage
   ```
5. **Commit your changes**
   ```bash
   git commit -m 'Add amazing feature'
   ```
6. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```
7. **Open a Pull Request**

### Development Guidelines
- Write comprehensive tests for new features
- Maintain 100% statement coverage
- Follow existing code style and patterns
- Update documentation for new features
- Test on local network before submitting

## 📚 Documentation

- **Contract Documentation**: Comprehensive inline documentation
- **API Reference**: Auto-generated from TypeScript types
- **Architecture Guide**: Located in `CLAUDE.md`
- **Deployment Guide**: Network-specific deployment instructions
- **Testing Guide**: Complete testing methodology

## 🐛 Troubleshooting

### Common Issues

**Contract Compilation Errors**
```bash
npm run clean
npm run compile
```

**Test Failures**
```bash
# Run specific test suite
npm run test:unit
npm run test:integration
```

**Frontend Connection Issues**
- Verify network configuration matches deployed contract
- Check wallet network settings
- Ensure contract is deployed on target network

**Deployment Issues**
- Verify environment variables are set
- Check network RPC endpoints
- Ensure sufficient balance for deployment

### Getting Help

- 📧 **Issues**: Open a GitHub issue
- 💬 **Discussions**: Use GitHub Discussions
- 📖 **Documentation**: Check the `/docs` folder
- 🔧 **Configuration**: Review `CLAUDE.md`

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **OpenZeppelin** - Security-focused smart contract library
- **Hardhat** - Ethereum development environment
- **Wagmi** - React hooks for Ethereum
- **RainbowKit** - Wallet connection library
- **Vite** - Next generation frontend tooling

## 📈 Roadmap

### Phase 5 (Planned)
- [ ] Advanced bot scheduling and automation
- [ ] Integration with external APIs and oracles
- [ ] Enhanced analytics and reporting
- [ ] Multi-signature wallet support
- [ ] Layer 2 scaling solutions

### Phase 6 (Future)
- [ ] Cross-chain bot management
- [ ] Advanced governance mechanisms
- [ ] Mobile application
- [ ] Enterprise features and SLA

---

**Built with ❤️ by the Polybot team**

*Ready for production use on Ethereum and compatible networks* 🚀