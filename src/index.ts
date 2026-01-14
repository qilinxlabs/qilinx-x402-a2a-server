import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import {
  createX402Server,
  type CronosNetwork,
  type X402ServiceConfig,
} from '@qilinxlabs/a2a-cronos-x402';

// ============================================================================
// Configuration
// ============================================================================

const PORT = parseInt(process.env.PORT || '8787', 10);
const HOST = process.env.PUBLIC_HOST || `http://localhost:${PORT}`;
const NETWORK = (process.env.NETWORK || 'cronos-testnet') as CronosNetwork;
const MERCHANT_ADDRESS = process.env.MERCHANT_ADDRESS || '';

// ============================================================================
// Deployed Contract Addresses (Cronos Testnet)
// ============================================================================

const TESTNET_CONTRACTS = {
  // Shared infrastructure
  settlementRouter: '0x80e941858065dfD4875030A7a30DfbfeE8c7742a',
  devUSDC: '0xc01efAaF7C5C61bEbFAeb358E1161b537b8bC0e0',

  // NFT Mint Hook
  nftMintHook: '0xf2A8921EEAda2734FeAbB9EC1d73fC5771B4Ec5B',
  randomNFT: '0xA8633f571c51ad0EA7b3c51EC930Ee51fF8F0551',

  // Reward Points Hook
  rewardHook: '0xaF49Bd5164D530aC5127d364F6ce4e079741950b',
  rewardToken: '0xF7A17B7EA6EBB661A88B45035D58f0699C7b9d31',

  // Transfer/Split Hook
  transferHook: '0xC94ebf218bb67d6FF5599B5a6457Ad5E70E0db8D',
};

// ============================================================================
// Service Definitions
// ============================================================================

const nftMintService: X402ServiceConfig = {
  id: 'nft-mint',
  title: 'NFT Mint Service',
  description: 'Mint a random NFT by paying with USDC via x402 protocol',
  hookType: 'nft-mint',
  hookAddress: TESTNET_CONTRACTS.nftMintHook,
  network: 'cronos-testnet',
  supportingContracts: {
    nftContract: TESTNET_CONTRACTS.randomNFT,
  },
  defaults: {
    paymentAmount: '0.1',
    facilitatorFee: '0',
    payTo: MERCHANT_ADDRESS,
  },
};

const rewardPointsService: X402ServiceConfig = {
  id: 'reward-points',
  title: 'Reward Points Service',
  description: 'Earn reward points by making a payment via x402 protocol',
  hookType: 'reward-points',
  hookAddress: TESTNET_CONTRACTS.rewardHook,
  network: 'cronos-testnet',
  supportingContracts: {
    rewardToken: TESTNET_CONTRACTS.rewardToken,
  },
  defaults: {
    paymentAmount: '0.1',
    facilitatorFee: '0',
    payTo: MERCHANT_ADDRESS,
  },
};

const transferSplitService: X402ServiceConfig = {
  id: 'transfer-split',
  title: 'Transfer/Split Payment Service',
  description: 'Transfer or split payments between multiple recipients via x402 protocol',
  hookType: 'transfer-split',
  hookAddress: TESTNET_CONTRACTS.transferHook,
  network: 'cronos-testnet',
  defaults: {
    paymentAmount: '0.1',
    facilitatorFee: '0',
    payTo: MERCHANT_ADDRESS,
  },
};

// ============================================================================
// Server Setup
// ============================================================================

async function main() {
  // Validate required config
  if (!MERCHANT_ADDRESS) {
    console.error('Error: MERCHANT_ADDRESS is required');
    process.exit(1);
  }

  // Create x402 server
  const x402Server = createX402Server({
    name: 'X402 Contract Services',
    description: 'x402 protocol services using deployed hook contracts on Cronos',
    url: HOST,
    network: NETWORK,
  });

  // Register services
  console.log('Registering x402 services...');

  try {
    await x402Server.addService(nftMintService);
    console.log('✓ NFT Mint service registered');
  } catch (error) {
    console.error('✗ Failed to register NFT Mint service:', error);
  }

  try {
    await x402Server.addService(rewardPointsService);
    console.log('✓ Reward Points service registered');
  } catch (error) {
    console.error('✗ Failed to register Reward Points service:', error);
  }

  try {
    await x402Server.addService(transferSplitService);
    console.log('✓ Transfer/Split service registered');
  } catch (error) {
    console.error('✗ Failed to register Transfer/Split service:', error);
  }

  // Create Express app
  const app = express();
  app.use(cors());
  app.use(express.json());

  // Mount x402 server middleware
  const router = express.Router();
  x402Server.expressMiddleware(router);
  app.use(router);

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', network: NETWORK });
  });

  // Start server
  app.listen(PORT, () => {
    console.log('');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('  X402 Contract Services Server');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`  URL:      ${HOST}`);
    console.log(`  Network:  ${NETWORK}`);
    console.log(`  Merchant: ${MERCHANT_ADDRESS.slice(0, 10)}...`);
    console.log('');
    console.log('  Endpoints:');
    console.log(`    GET  /.well-known/agent.json     - Agent card`);
    console.log(`    GET  /api/x402/services          - List services`);
    console.log(`    GET  /api/x402/services/:id      - Service details`);
    console.log(`    GET  /health                     - Health check`);
    console.log('');
    console.log('  Registered Services:');
    for (const service of x402Server.listServices()) {
      console.log(`    - ${service.id}: ${service.title}`);
      console.log(`      Hook: ${service.hookAddress}`);
    }
    console.log('═══════════════════════════════════════════════════════════');
    console.log('');
  });
}

main().catch(console.error);
