# 🎯 Plinko Lab - Provably Fair Plinko Game

A fully interactive, provably-fair Plinko game built with **Next.js 16**, **TypeScript**, **Prisma**, and **MongoDB Atlas**. Features a commit-reveal RNG protocol, deterministic outcome engine, canvas-based animations, and public verifier.

![Next.js](https://img.shields.io/badge/Next.js-16.2.3-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-6.19.3-2D3748?logo=prisma)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb)
![Tests](https://img.shields.io/badge/Tests-35%20passing-success)

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **MongoDB Atlas** account (or local MongoDB)
- Git

### Installation & Setup

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd plinko-lab

# 2. Install dependencies
npm install

# 3. Setup environment variables
# Create .env.local file with your MongoDB connection string
echo 'DATABASE_URL="mongodb+srv://username:password@cluster.mongodb.net/plinko-lab"' > .env.local

# 4. Generate Prisma client
npx prisma generate

# 5. Run development server
npm run dev
```

Visit **http://localhost:3000** to play the game! 🎮

### Environment Variables

Create a `.env.local` file in the root directory:

```env
DATABASE_URL="mongodb+srv://username:password@cluster.mongodb.net/plinko-lab?retryWrites=true&w=majority"
```

**Note:** Replace `username`, `password`, and `cluster` with your MongoDB Atlas credentials.

---

## 📋 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server on http://localhost:3000 |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm test` | Run all unit tests (35 tests) |
| `npm run test:watch` | Run tests in watch mode |
| `npx prisma generate` | Regenerate Prisma client |
| `npx prisma studio` | Open Prisma Studio (database GUI) |

---

## � How to Play

1. **Choose Drop Column** (0-12) - Select where the ball drops from
2. **Set Bet Amount** - Enter your bet in cents
3. **Click "Drop Ball"** - Watch the ball fall through pegs
4. **See Results** - Ball lands in a bin with a payout multiplier
5. **Verify Fairness** - Go to `/verify` page to check any round

### Keyboard Controls ⌨️

- **Arrow Keys** (←/→) - Select drop column
- **Space** - Drop the ball
- **Tab** - Navigate between controls

---

## �🏗️ Architecture

### Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| **Backend** | Next.js API Routes (serverless) |
| **Database** | MongoDB Atlas + Prisma ORM 6 |
| **Crypto** | SHA-256 (Node.js crypto module) |
| **PRNG** | xorshift32 (deterministic) |
| **Testing** | Jest + React Testing Library |
| **Animation** | HTML5 Canvas + Web Audio API |

### Project Structure

```
plinko-lab/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Main game page
│   ├── layout.tsx                # Root layout
│   ├── verify/
│   │   └── page.tsx              # Verifier page
│   └── api/                      # API Routes
│       ├── rounds/
│       │   ├── commit/route.ts   # POST - Create round
│       │   ├── route.ts          # GET - List rounds
│       │   └── [id]/
│       │       ├── start/route.ts   # POST - Start round
│       │       ├── reveal/route.ts  # POST - Reveal seed
│       │       └── route.ts         # GET - Get round
│       └── verify/route.ts       # POST - Verify round
├── components/
│   ├── PlinkoBoard.tsx           # Canvas-based Plinko board
│   ├── Controls.tsx              # Game controls
│   ├── PayTable.tsx              # Payout multipliers
│   ├── GameStats.tsx             # Session statistics
│   ├── RoundHistory.tsx          # Recent rounds
│   ├── Confetti.tsx              # Win celebration
│   └── SoundToggle.tsx           # Audio controls
├── lib/
│   ├── crypto.ts                 # SHA-256 utilities
│   ├── rng.ts                    # xorshift32 PRNG
│   ├── engine.ts                 # Deterministic game engine
│   ├── payout.ts                 # Multiplier calculations
│   ├── sounds.ts                 # Web Audio API
│   └── db.ts                     # Prisma client singleton
├── hooks/
│   └── useReducedMotion.ts       # Accessibility hook
├── prisma/
│   └── schema.prisma             # MongoDB schema
└── __tests__/                    # Unit & integration tests
    ├── crypto.test.ts            # 4 tests
    ├── rng.test.ts               # 4 tests
    ├── engine.test.ts            # 8 tests
    ├── payout.test.ts            # 7 tests
    ├── api.test.ts               # 8 tests
    └── hooks.test.ts             # 4 tests
```

---

## 🔒 Provably Fair System

### Commit-Reveal Protocol

Our game uses a **cryptographic commit-reveal protocol** to ensure fairness:

```
1. SERVER generates random serverSeed (64 hex chars) + nonce
2. SERVER publishes commitHex = SHA256(serverSeed:nonce)
3. CLIENT provides clientSeed when starting round
4. COMBINED seed = SHA256(serverSeed:clientSeed:nonce)
5. All randomness derives from combinedSeed (deterministic)
6. After round, SERVER reveals serverSeed for verification
```

**Why it's fair:**
- Server commits to outcome BEFORE client input
- Client can verify server didn't cheat
- 100% reproducible outcomes
- No server-side manipulation possible

### Deterministic Engine

#### PRNG (xorshift32)
- Seeded from first 4 bytes of `combinedSeed` (big-endian uint32)
- Generates numbers in range [0, 1)
- Same seed → Same sequence (always)

#### Peg Map Generation
- **12 rows**, row `r` has `r+1` pegs
- Each peg has `leftBias ∈ [0.4, 0.6]`
- Formula: `leftBias = 0.5 + (rand() - 0.5) * 0.2`
- Rounded to 6 decimals for stable hashing

#### Drop Column Influence
- Adjustment: `adj = (dropColumn - 6) * 0.01`
- Applied to leftBias: `adjustedBias = clamp(leftBias + adj, 0, 1)`

#### Path Simulation
- 12 decisions (LEFT or RIGHT)
- Decision: `direction = (rand() < adjustedBias) ? LEFT : RIGHT`
- Final position = `binIndex` (0-12)

#### Verification
- `pegMapHash = SHA256(JSON.stringify(pegMap))`
- Stored in database for verification

### Test Vectors (Assignment Provided)

```javascript
// Inputs
serverSeed = "b2a5f3f32a4d9c6ee7a8c1d33456677890abcdeffedcba0987654321ffeeddcc"
nonce = "42"
clientSeed = "candidate-hello"
dropColumn = 6

// Expected Outputs
commitHex = "bb9acdc67f3f18f3345236a01f0e5072596657a9005c7d8a22cff061451a6b34"
combinedSeed = "e1dddf77de27d395ea2be2ed49aa2a59bd6bf12ee8d350c16c008abd406c07e0"
First 5 rand() = [0.1106166649, 0.7625129214, 0.0439292176, 0.4578678815, 0.3438999297]
binIndex = 6
```

✅ **All test vectors pass in our implementation!**

---

## 🧪 Testing

### Run Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test rng.test.ts
```

### Test Coverage

| Test Suite | Tests | Status |
|------------|-------|--------|
| **crypto.test.ts** | 4 | ✅ Passing |
| **rng.test.ts** | 4 | ✅ Passing |
| **engine.test.ts** | 8 | ✅ Passing |
| **payout.test.ts** | 7 | ✅ Passing |
| **api.test.ts** | 8 | ✅ Passing |
| **hooks.test.ts** | 4 | ✅ Passing |
| **Total** | **35** | **✅ All Passing** |

Tests verify:
- ✅ SHA-256 commit/combined seed generation
- ✅ xorshift32 PRNG determinism with test vectors
- ✅ Engine reproducibility (same seed = same outcome)
- ✅ Payout calculations
- ✅ API flow (commit → start → reveal)
- ✅ React hooks behavior

---

## 🎨 Features

### ✅ Implemented Features

- ✅ **Provably Fair System** - Commit-reveal protocol
- ✅ **Deterministic Engine** - 100% reproducible outcomes
- ✅ **Public Verifier** - Verify any round at `/verify`
- ✅ **Canvas Animation** - Smooth ball physics
- ✅ **Sound Effects** - Peg hits, landing sounds (Web Audio API)
- ✅ **Keyboard Controls** - Arrow keys + Space
- ✅ **Accessibility** - ARIA labels, reduced motion support
- ✅ **Mobile Responsive** - Works on all screen sizes
- ✅ **Session Stats** - Track rounds, wagered, won
- ✅ **Round History** - View recent rounds
- ✅ **Confetti Effect** - Celebration on big wins (2x+)

### Payout Table

| Bin | Multiplier | Probability |
|-----|------------|-------------|
| 0   | **16.0x** 🔥 | ~0.02% |
| 1   | **9.0x** | ~0.3% |
| 2   | **2.0x** | ~3.2% |
| 3   | 1.4x | ~9.6% |
| 4   | 1.1x | ~19.3% |
| 5   | 1.0x | ~22.6% |
| 6   | 0.5x | ~22.6% |
| 7   | 1.0x | ~22.6% |
| 8   | 1.1x | ~19.3% |
| 9   | 1.4x | ~9.6% |
| 10  | **2.0x** | ~3.2% |
| 11  | **9.0x** | ~0.3% |
| 12  | **16.0x** 🔥 | ~0.02% |

**Symmetric paytable** - Edge bins have higher multipliers!

---

## 🌐 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Endpoints

#### 1. Create Round (Commit)
```http
POST /api/rounds/commit
```

**Response:**
```json
{
  "roundId": "507f1f77bcf86cd799439011",
  "commitHex": "bb9acdc67f3f18f3345236a01f0e5072...",
  "nonce": "123456"
}
```

#### 2. Start Round
```http
POST /api/rounds/:id/start
Content-Type: application/json

{
  "clientSeed": "my-random-seed",
  "betCents": 100,
  "dropColumn": 6
}
```

**Response:**
```json
{
  "roundId": "507f1f77bcf86cd799439011",
  "pegMapHash": "b1190023fb3c18243bd0c6b8...",
  "rows": 12,
  "binIndex": 7,
  "payoutMultiplier": 1.0,
  "path": [...]
}
```

#### 3. Reveal Round
```http
POST /api/rounds/:id/reveal
```

**Response:**
```json
{
  "roundId": "507f1f77bcf86cd799439011",
  "serverSeed": "b2a5f3f32a4d9c6ee7a8c1d3...",
  "nonce": "123456",
  "commitHex": "bb9acdc67f3f18f3345236a01f0e5072..."
}
```

#### 4. Get Round Details
```http
GET /api/rounds/:id
```

#### 5. List Recent Rounds
```http
GET /api/rounds?limit=10
```

#### 6. Verify Round
```http
POST /api/verify
Content-Type: application/json

{
  "serverSeed": "b2a5f3f32a4d9c6ee7a8c1d3...",
  "clientSeed": "my-random-seed",
  "nonce": "123456",
  "dropColumn": 6
}
```

---

## 🤖 AI Usage Disclosure

This project was built with **AI assistance** (Claude Sonnet 4.5 via Kiro IDE).

### What AI Helped With:

1. **Project Setup** ✅
   - Next.js 16 initialization with TypeScript
   - Prisma configuration with MongoDB
   - Folder structure and file organization

2. **Core Algorithms** ✅
   - xorshift32 PRNG implementation
   - Deterministic engine logic
   - SHA-256 commit-reveal protocol
   - Peg map generation algorithm

3. **Testing** ✅
   - Jest configuration for Next.js
   - Unit test structure matching assignment specs
   - Test vector verification
   - Integration tests for API flow

4. **Frontend Components** ✅
   - React component structure
   - Canvas-based Plinko board
   - Ball animation logic
   - Accessibility features (ARIA, keyboard nav)

5. **API Routes** ✅
   - Next.js 16 route handlers
   - MongoDB queries with Prisma
   - Error handling patterns

6. **Documentation** ✅
   - README structure
   - Code comments
   - API documentation

### What Was Customized:

- MongoDB Atlas connection setup
- Environment variable configuration
- Troubleshooting Prisma 7 → Prisma 6 downgrade
- Cache clearing and debugging
- Final code cleanup and optimization

### Development Approach:

- **Incremental phases** - Built in 8 phases from setup to testing
- **Test-driven** - Verified test vectors at each step
- **Assignment-focused** - Followed all requirements strictly
- **Professional quality** - Production-ready code with proper error handling

---

## ⏱️ Time Log

| Phase | Task | Time |
|-------|------|------|
| **Phase 1** | Project setup, Prisma, folder structure | ~1 hour |
| **Phase 2** | Core RNG & fairness logic (crypto, rng, engine) | ~2 hours |
| **Phase 3** | Database schema, API endpoints | ~2 hours |
| **Phase 4** | Frontend UI (controls, stats, history) | ~2 hours |
| **Phase 5** | Plinko board, canvas animation, sounds | ~3 hours |
| **Phase 6** | Verifier page | ~1 hour |
| **Phase 7** | Accessibility (keyboard, reduced motion, ARIA) | ~1.5 hours |
| **Phase 8** | Testing (35 tests across 6 suites) | ~2 hours |
| **Debugging** | Prisma 7 issues, route 404 fixes | ~1.5 hours |
| **Documentation** | README, comments, cleanup | ~1 hour |
| **Total** | | **~17 hours** |

---

## � Deployment

### Deploy to Vercel

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login to Vercel
vercel login

# 3. Deploy
vercel

# 4. Add environment variable in Vercel dashboard
# DATABASE_URL = your-mongodb-atlas-connection-string
```

### Environment Variables for Production

In Vercel dashboard, add:
```
DATABASE_URL=mongodb+srv://username:password@cluster.mongodb.net/plinko-lab
```

---

## 🐛 Troubleshooting

### Issue: Prisma Client not initializing

**Solution:** Regenerate Prisma client
```bash
npx prisma generate
```

### Issue: MongoDB connection error

**Solution:** Check your `.env.local` file has correct MongoDB Atlas URL

### Issue: Tests failing

**Solution:** Ensure all dependencies are installed
```bash
npm install
npm test
```

### Issue: Port 3000 already in use

**Solution:** Kill the process or use different port
```bash
# Windows
taskkill /F /IM node.exe

# Mac/Linux
lsof -ti:3000 | xargs kill
```

---

## 📝 License

This is an assignment project for **Daphnis Labs Full-Stack Developer Intern** position.  
**No real money involved** - Educational purposes only.

---

**Made with ❤️ for Daphnis Labs Internship Assignment**
