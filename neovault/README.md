# NeoVault — Digital Banking Platform

> **A production-grade fintech application built as the target-under-test (TUT) for a senior QA automation project.**

---

## Project Context

This project is maintained by the **NeoVault Engineering Team**.
- **Product Manager**: Ella Torres (`ella.admin@neovault.io`)
- **QA Engineer**: *(You)*
- **Sprint**: 1 — Core Banking MVP

Ella's brief:
> *"We're building NeoVault, a digital banking MVP. Sprint 1 scope: user authentication, account dashboard, fund transfers, and KYC onboarding. QA is looped in from day one. Let's ship something we're proud of."*

---

## Architecture

```
neovault/
├── backend/                  # REST API (Node.js + Express)
│   ├── src/
│   │   ├── routes/           # auth, accounts, transfers, kyc
│   │   ├── middleware/       # JWT auth, role guard
│   │   ├── db/               # NeDB datastore + seed script
│   │   └── server.js         # Entry point
│   └── .env
├── frontend/                 # React SPA
│   └── src/
│       ├── pages/            # Login, Register, Dashboard, Transfer, KYC, Transactions
│       ├── components/       # Navbar
│       ├── context/          # AuthContext
│       └── services/         # Axios API layer
└── qa-automation/            # Coming in Phase 2 →
    ├── src/test/java/        # Selenium UI tests (TestNG + POM)
    ├── api/                  # RestAssured API tests
    └── .github/workflows/    # GitHub Actions CI/CD
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- npm 8+

### 1. Install dependencies
```bash
# From project root
cd backend && npm install
cd ../frontend && npm install
```

### 2. Seed the database
```bash
cd backend && node src/db/seed.js
```

### 3. Start the API server
```bash
cd backend && node src/server.js
# Running on http://localhost:3001
```

### 4. Start the frontend (new terminal)
```bash
cd frontend && npm start
# Running on http://localhost:3000
```

---

## Test Credentials

| Role     | Email                        | Password        |
|----------|------------------------------|-----------------|
| Customer | john.doe@neovault.io         | Password123!    |
| Customer | jane.smith@neovault.io       | Password123!    |
| Locked   | locked.user@neovault.io      | Password123!    |
| Admin    | ella.admin@neovault.io       | AdminPass456!   |

---

## API Reference

### Base URL: `http://localhost:3001/api`

All protected endpoints require: `Authorization: Bearer <token>`

### Auth
| Method | Endpoint           | Auth | Description           |
|--------|--------------------|------|-----------------------|
| POST   | /auth/login        | ✗    | Login, get JWT        |
| POST   | /auth/register     | ✗    | Register new user     |
| GET    | /auth/me           | ✓    | Get current user      |
| POST   | /auth/logout       | ✓    | Logout (stateless)    |

### Accounts
| Method | Endpoint                            | Auth         | Description                |
|--------|-------------------------------------|--------------|----------------------------|
| GET    | /accounts                           | ✓ Customer   | Get own accounts           |
| GET    | /accounts/:id                       | ✓ Customer   | Get single account         |
| GET    | /accounts/:id/transactions          | ✓ Customer   | Get transaction history    |
| GET    | /accounts/admin/all                 | ✓ Admin      | Get all accounts           |
| PATCH  | /accounts/:id/status                | ✓ Admin      | Update account status      |

### Transfers
| Method | Endpoint              | Auth | Description          |
|--------|-----------------------|------|----------------------|
| POST   | /transfers            | ✓    | Initiate transfer    |
| GET    | /transfers/:id        | ✓    | Get transaction      |

### KYC
| Method | Endpoint              | Auth         | Description          |
|--------|-----------------------|--------------|----------------------|
| POST   | /kyc/submit           | ✓ Customer   | Submit KYC docs      |
| GET    | /kyc/status           | ✓ Customer   | Get own KYC status   |
| GET    | /kyc/pending          | ✓ Admin      | List pending KYC     |
| PATCH  | /kyc/:id/review       | ✓ Admin      | Approve/reject KYC   |

### Health
| Method | Endpoint     | Auth | Description  |
|--------|--------------|------|--------------|
| GET    | /health      | ✗    | Health check |

---

## Key Test Scenarios (for QA)

### Authentication
- ✅ Successful login returns 200 + JWT
- ✅ Invalid password returns 401
- ✅ Locked account returns 403
- ✅ JWT expiry returns 401
- ✅ Missing token returns 401
- ✅ Password validation on register (uppercase, number, special char)
- ✅ Duplicate email returns 409

### Transfers
- ✅ Successful transfer deducts/credits correct balances
- ✅ Insufficient funds returns 422 + logs failed transaction
- ✅ Transfer to same account returns 400
- ✅ Transfer from frozen account returns 422
- ✅ Amount = 0 or negative returns 400
- ✅ Transfer to non-existent account returns 404
- ✅ Unauthorized user cannot transfer from another's account

### KYC
- ✅ Submit KYC returns 201 with pending status
- ✅ Duplicate pending submission returns 409
- ✅ Approved user cannot resubmit
- ✅ Rejected user can resubmit
- ✅ Admin can approve/reject with notes
- ✅ Non-admin cannot access /kyc/pending

### Accounts
- ✅ User cannot access another user's account
- ✅ Admin can access all accounts
- ✅ Admin can freeze/unfreeze accounts
- ✅ Pagination works on transaction history

---

## QA Automation (Phase 2)

The `qa-automation/` folder will contain:
- **Selenium 4 + Java + TestNG** — UI test suite with Page Object Model
- **RestAssured** — API contract + integration tests
- **Allure Reports** — Rich HTML test reports
- **GitHub Actions** — CI/CD pipeline triggering tests on every PR

---

## Environment Variables

```env
PORT=3001
NODE_ENV=development
JWT_SECRET=neovault_jwt_secret_dev_2024_super_secure
```

---

*NeoVault is a simulated fintech platform for QA automation training purposes only.*
