# A2A x402 Server Example

Example implementation of an A2A (Agent-to-Agent) x402 payment server using the `@qilinxlabs/a2a-cronos` library. This server demonstrates how to create paywalled resources and register x402 payment contracts as discoverable services.

## What is A2A x402?

A2A x402 is a protocol for agent-to-agent payments on the Cronos blockchain. It enables:

- **Paywalled Resources**: Services that require payment before access
- **Agent Discovery**: Standardized `.well-known/agent-card.json` endpoint for service discovery
- **Payment Challenges**: HTTP 402 responses with payment requirements
- **Settlement**: Automated payment verification and resource delivery

## Features

- ✅ x402 payment paywall implementation
- ✅ Agent card discovery endpoint
- ✅ Payment challenge generation (402 responses)
- ✅ Settlement endpoint with payment verification
- ✅ Multiple paywalled resources
- ✅ Cronos mainnet and testnet support

## Setup

```bash
# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env

# Configure your .env file with:
# - MERCHANT_ADDRESS: Your wallet address to receive payments
# - MERCHANT_PRIVATE_KEY: Private key for settlement verification
# - NETWORK: cronos or cronos-testnet
# - PUBLIC_HOST: Your server's public URL
```

## Run

```bash
# Development
pnpm dev

# Production build
pnpm build
pnpm start
```

## Architecture

### Core Components

1. **A2A Server** (`src/lib/a2a-server.ts`)
   - Initializes the x402 payment server
   - Registers paywalled resources
   - Generates agent cards for discovery

2. **Controllers** (`src/controllers/`)
   - Handle HTTP requests for resources
   - Return 402 challenges when payment required
   - Process settlement requests

3. **Services** (`src/services/`)
   - Business logic for resources
   - Payment verification
   - Resource delivery after payment

### Paywalled Resources

Resources are registered with the A2A server and require payment before access:

```typescript
a2aServer.registerResource({
  id: 'resource-id',
  name: 'Resource Name',
  description: 'What this resource provides',
  price: '1.0',
  currency: 'USDC',
  handler: async (paymentProof) => {
    // Deliver resource after payment verification
    return resourceData;
  }
});
```

## API Endpoints

### Discovery

| Method | Path | Description |
|--------|------|-------------|
| GET | `/.well-known/agent-card.json` | Agent card for service discovery |

### Resources

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/resources` | List all available resources |
| GET | `/api/resources/{id}` | Get resource (returns 402 if unpaid) |
| POST | `/api/resources/{id}/settle` | Settlement endpoint for payment |

### Health

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check endpoint |

## Payment Flow

1. **Discovery**: Agent queries `/.well-known/agent-card.json` to discover available resources
2. **Request**: Agent requests resource via `GET /api/resources/{id}`
3. **Challenge**: Server returns 402 with payment requirements
4. **Payment**: Agent submits payment via `POST /api/resources/{id}/settle`
5. **Verification**: Server verifies payment on-chain
6. **Delivery**: Server returns resource data

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `MERCHANT_ADDRESS` | Wallet address to receive payments | Yes |
| `MERCHANT_PRIVATE_KEY` | Private key for settlement | Yes |
| `NETWORK` | `cronos` or `cronos-testnet` | Yes |
| `PUBLIC_HOST` | Public URL of your server | Yes |
| `PORT` | Server port (default: 8787) | No |

## Development

```bash
# Install dependencies
pnpm install

# Run in development mode with hot reload
pnpm dev

# Build for production
pnpm build

# Run production build
pnpm start

# Lint code
pnpm lint
```

## Live Demo

A live instance of this server is deployed at:

**https://qilinx-x402-a2a-server.vercel.app/**

This is the example server used by the [Qilinx402 Dashboard](https://qilinx-x402.vercel.app) for demonstrating A2A x402 payments.

## Learn More

- [Qilinx402 Dashboard](https://qilinx-x402.vercel.app)
- [@qilinxlabs/a2a-cronos NPM Package](https://www.npmjs.com/package/@qilinxlabs/a2a-cronos)
