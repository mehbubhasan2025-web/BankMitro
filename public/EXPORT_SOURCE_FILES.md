# Bank Mitro - Source Files Export

## Project Statistics

- **Total Source Files**: 216 files
- **TypeScript Files**: ~180 files
- **React Components**: ~50 components
- **API Routes**: 95 endpoints
- **Database Tables**: 12 tables
- **Documentation Files**: 70+ files

---

## Key Source Files

### Configuration Files (Root)

```
package.json              # Dependencies and scripts
tsconfig.json             # TypeScript configuration
vite.config.ts            # Vite build configuration
drizzle.config.ts         # Database ORM configuration
tailwind.config.js        # Tailwind CSS configuration
postcss.config.js         # PostCSS configuration
eslint.config.js          # ESLint configuration
.gitignore                # Git ignore rules
.env.example              # Environment variables template
README.md                 # Project documentation
```

---

## Source Code Structure

### src/ (Main Application)

#### Frontend Components
```
src/components/
├── ui/                   # shadcn UI components (40+ components)
│   ├── button.tsx
│   ├── card.tsx
│   ├── dialog.tsx
│   ├── form.tsx
│   ├── input.tsx
│   ├── select.tsx
│   ├── table.tsx
│   └── ... (35+ more)
├── AepsDailyAuth.tsx     # AEPS 2FA component
├── CameraCapture.tsx     # Camera/photo capture
├── DocumentUpload.tsx    # KYC document upload
├── EkoOnboarding.tsx     # Eko merchant onboarding
├── RDDeviceSelector.tsx  # Biometric device selector
└── Spinner.tsx           # Loading spinner
```

#### Pages
```
src/pages/
├── index.tsx             # Home/landing page
├── login.tsx             # Login page
├── register.tsx          # Registration page
├── dashboard.tsx         # Main dashboard
├── aeps.tsx              # AEPS transactions
├── aeps-onboarding.tsx   # AEPS KYC onboarding
├── dmt.tsx               # Money transfer
├── bbps.tsx              # Bill payments
├── cms.tsx               # Cash management
├── recharge.tsx          # Mobile/DTH recharge
├── wallet.tsx            # Wallet management
├── profile.tsx           # User profile
├── transactions.tsx      # Transaction history
├── users.tsx             # User management (admin)
├── commission.tsx        # Commission settings
├── brands.tsx            # White-label brands
└── _404.tsx              # 404 error page
```

#### Layouts
```
src/layouts/
├── RootLayout.tsx        # Main app layout
├── Website.tsx           # Public website layout
├── Dashboard.tsx         # Dashboard layout (generic)
├── SuperAdminDashboard.tsx   # Super admin layout
├── AdminDashboard.tsx        # Admin layout
├── DistributorDashboard.tsx  # Distributor layout
├── RetailerDashboard.tsx     # Retailer layout
├── RoleBasedDashboard.tsx    # Role-based router
└── parts/
    ├── Header.tsx        # Header component
    └── Footer.tsx        # Footer component
```

#### Backend API Routes
```
src/server/api/
├── auth/                 # Authentication
│   ├── login/POST.ts
│   ├── register/POST.ts
│   ├── verify/GET.ts
│   └── logout/POST.ts
├── aeps/                 # AEPS services
│   ├── onboard/POST.ts
│   ├── onboard/GET.ts
│   ├── daily-auth/GET.ts
│   ├── daily-auth/POST.ts
│   ├── cash-withdrawal/POST.ts
│   ├── balance-enquiry/POST.ts
│   ├── mini-statement/POST.ts
│   └── aadhaar-pay/POST.ts
├── dmt/                  # Money transfer
│   ├── verify-sender/POST.ts
│   ├── register-sender/POST.ts
│   ├── beneficiaries/GET.ts
│   ├── add-beneficiary/POST.ts
│   ├── delete-beneficiary/POST.ts
│   └── transfer/POST.ts
├── bbps/                 # Bill payments
│   ├── billers/GET.ts
│   ├── billers/POST.ts
│   ├── fetch-bill/POST.ts
│   └── pay-bill/POST.ts
├── cms/                  # Cash management
│   ├── banks/GET.ts
│   ├── deposit/POST.ts
│   └── withdrawal/POST.ts
├── recharge/             # Recharge services
│   ├── operators/GET.ts
│   ├── plans/POST.ts
│   └── process/POST.ts
├── wallet/               # Wallet operations
│   ├── transactions/GET.ts
│   ├── transfer/POST.ts
│   ├── transfer-by-mobile/POST.ts
│   ├── validate-mobile/POST.ts
│   └── admin-credit-debit/POST.ts
├── commission/           # Commission management
│   ├── packages/GET.ts
│   ├── packages/POST.ts
│   ├── packages/[packageId]/PUT.ts
│   ├── packages/[packageId]/DELETE.ts
│   ├── slabs/GET.ts
│   ├── slabs/POST.ts
│   └── calculate/POST.ts
├── super-admin/          # Super admin APIs (25+ endpoints)
├── admin/                # Admin APIs (6 endpoints)
├── distributor/          # Distributor APIs (6 endpoints)
├── eko/                  # Eko integration (8 endpoints)
├── brands/               # White-label brands (3 endpoints)
├── webhooks/             # Webhook handlers (3 endpoints)
└── health/GET.ts         # Health check
```

#### Database
```
src/server/db/
├── client.ts             # Database connection
├── schema.ts             # Drizzle ORM schema (12 tables)
└── migrate.ts            # Migration runner
```

#### Middleware
```
src/server/middleware/
└── auth-middleware.ts    # JWT authentication
```

#### Utilities
```
src/lib/
├── utils.ts              # General utilities
├── api-client.ts         # API fetch helpers
├── auth.ts               # Auth helpers
├── commission.ts         # Commission calculations
├── eko-api.ts            # Eko API client
└── rechargedaddy-api.ts  # RechargeDaddy API client
```

#### Styles
```
src/styles/
└── globals.css           # Global styles + Tailwind
```

#### App Entry
```
src/
├── main.tsx              # React entry point
├── App.tsx               # App router
└── routes.tsx            # Route definitions
```

---

## Database Migrations

```
drizzle/
├── meta/
│   ├── _journal.json     # Migration journal
│   └── 0000-0009_snapshot.json  # Schema snapshots
└── 0000-0009_*.sql       # Migration SQL files
```

---

## Documentation

```
docs/
├── AEPS_*.md             # AEPS documentation (10 files)
├── DMT_*.md              # DMT documentation (5 files)
├── EKO_*.md              # Eko integration (15 files)
├── RECHARGEDADDY_*.md    # RechargeDaddy docs (5 files)
├── COMMISSION_*.md       # Commission system (3 files)
├── DEPLOYMENT_*.md       # Deployment guides (10 files)
├── SUPER_ADMIN_*.md      # Super admin docs (5 files)
├── BRAND_*.md            # White-label docs (3 files)
└── ... (70+ total files)
```

---

## Scripts

```
scripts/
├── create-super-admin.ts # Create super admin user
├── generate-icons.js     # Generate PWA icons
└── seed-users.ts         # Seed test users
```

---

## Public Assets

```
public/
├── assets/
│   ├── icons/            # PWA icons (8 sizes)
│   └── uploads/          # User uploaded files
├── images/
│   └── bank-mitro-icon.png  # App logo
├── manifest.json         # PWA manifest
├── robots.txt            # SEO robots file
├── sw.js                 # Service worker
└── analytics.js          # Analytics script
```

---

## Configuration Files Detail

### package.json
- 58 production dependencies
- 32 development dependencies
- 25 npm scripts
- Node.js 18+ required

### tsconfig.json
- Strict TypeScript mode
- Path aliases (@/)
- React 19 JSX runtime
- ES2022 target

### vite.config.ts
- React plugin
- API routes plugin
- Path resolution
- Build optimization

### drizzle.config.ts
- MySQL connection
- Schema path
- Migration output

### tailwind.config.js
- Custom color scheme
- shadcn UI integration
- Animations
- Responsive breakpoints

---

## Important Files to Review

### Must Read:
1. **README.md** - Project overview
2. **DEPLOYMENT_PACKAGE.md** - Deployment guide
3. **EXPORT_ENVIRONMENT.md** - Environment variables
4. **EXPORT_API_ROUTES.md** - API documentation
5. **EXPORT_DATABASE_SCHEMA.sql** - Database structure

### Configuration:
6. **package.json** - Dependencies
7. **tsconfig.json** - TypeScript settings
8. **vite.config.ts** - Build settings
9. **drizzle.config.ts** - Database settings

### Core Logic:
10. **src/server/db/schema.ts** - Database schema
11. **src/server/middleware/auth-middleware.ts** - Authentication
12. **src/lib/eko-api.ts** - Eko integration
13. **src/lib/rechargedaddy-api.ts** - Recharge integration

---

## File Size Summary

| Category | Files | Total Size |
|----------|-------|------------|
| Source Code | 216 | ~2.5 MB |
| Documentation | 70+ | ~1.2 MB |
| Dependencies | 1 | ~500 MB |
| Database Migrations | 10 | ~50 KB |
| Public Assets | 20+ | ~1.5 MB |
| **Total** | **300+** | **~505 MB** |

---

## Lines of Code

| Language | Files | Lines | Code | Comments |
|----------|-------|-------|------|----------|
| TypeScript | 180 | ~25,000 | ~20,000 | ~2,000 |
| TSX (React) | 50 | ~8,000 | ~6,500 | ~500 |
| CSS | 1 | ~500 | ~400 | ~50 |
| SQL | 10 | ~300 | ~250 | ~30 |
| Markdown | 70+ | ~15,000 | ~12,000 | ~1,000 |
| **Total** | **311** | **~48,800** | **~39,150** | **~3,580** |

---

## Technology Stack Summary

### Frontend
- React 19
- TypeScript 5.7
- Vite 6.4
- Tailwind CSS 3.4
- shadcn UI
- React Router 7
- React Hook Form
- Zod validation
- Zustand (state)
- TanStack Query

### Backend
- Node.js 18+
- Express.js 5
- Drizzle ORM
- MySQL 8
- JWT authentication
- Multer (file upload)
- Nodemailer (email)

### Build Tools
- Vite
- TypeScript
- ESLint
- Prettier
- PostCSS
- Autoprefixer

### Testing
- Vitest
- Testing Library

### External APIs
- Eko API (AEPS, DMT, BBPS, CMS)
- RechargeDaddy API (Recharge)

---

## Next Steps for Developer

1. **Review all EXPORT_*.md files** in root directory
2. **Read docs/ folder** for detailed documentation
3. **Check package.json** for dependencies
4. **Review src/server/db/schema.ts** for database structure
5. **Study src/server/api/** for API implementation
6. **Test locally** before deploying to VPS
7. **Follow DEPLOYMENT_PACKAGE.md** for production setup

---

**All source files are included in the Airo project and ready for export!**
