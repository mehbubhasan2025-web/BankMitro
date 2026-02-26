# Bank Mitro - Dependencies Export

## Package Information
- **Name**: v8-app-template (Bank Mitro)
- **Version**: 1.0.0
- **Node Version**: >=18.17.0
- **NPM Version**: >=9.0.0

---

## Production Dependencies (58 packages)

### Core Framework
```json
"react": "^19.0.0",
"react-dom": "^19.0.0",
"react-router-dom": "^7.0.2"
```

### UI Components (Radix UI)
```json
"@radix-ui/react-accordion": "^1.2.12",
"@radix-ui/react-alert-dialog": "^1.1.15",
"@radix-ui/react-aspect-ratio": "^1.1.7",
"@radix-ui/react-avatar": "^1.1.10",
"@radix-ui/react-checkbox": "^1.3.3",
"@radix-ui/react-collapsible": "^1.1.12",
"@radix-ui/react-context-menu": "^2.2.16",
"@radix-ui/react-dialog": "^1.1.15",
"@radix-ui/react-dropdown-menu": "^2.1.16",
"@radix-ui/react-hover-card": "^1.1.15",
"@radix-ui/react-label": "^2.1.7",
"@radix-ui/react-menubar": "^1.1.16",
"@radix-ui/react-navigation-menu": "^1.2.14",
"@radix-ui/react-popover": "^1.1.15",
"@radix-ui/react-progress": "^1.1.7",
"@radix-ui/react-scroll-area": "^1.2.10",
"@radix-ui/react-select": "^2.2.6",
"@radix-ui/react-separator": "^1.1.7",
"@radix-ui/react-slider": "^1.3.6",
"@radix-ui/react-slot": "^1.2.3",
"@radix-ui/react-switch": "^1.2.6",
"@radix-ui/react-tabs": "^1.1.13",
"@radix-ui/react-toast": "^1.2.3",
"@radix-ui/react-toggle": "^1.1.10",
"@radix-ui/react-toggle-group": "^1.1.11",
"@radix-ui/react-tooltip": "^1.2.8"
```

### Styling
```json
"tailwind-merge": "^2.6.0",
"class-variance-authority": "^0.7.1",
"clsx": "^2.1.1",
"next-themes": "^0.4.6"
```

### Database (Drizzle ORM)
```json
"drizzle-orm": "^0.44.7",
"mysql2": "^3.15.3"
```

### Forms & Validation
```json
"react-hook-form": "^7.62.0",
"@hookform/resolvers": "^3.10.0",
"zod": "^3.25.76"
```

### State Management
```json
"zustand": "^5.0.2",
"@tanstack/react-query": "^5.62.11",
"@tanstack/react-query-devtools": "^5.62.11"
```

### File Upload
```json
"multer": "^2.0.2",
"@types/multer": "^2.0.0"
```

### Utilities
```json
"date-fns": "^4.1.0",
"lucide-react": "^0.454.0",
"@heroicons/react": "^2.2.0",
"cmdk": "^1.1.1",
"sonner": "^2.0.7",
"input-otp": "^1.4.2",
"embla-carousel-react": "^8.6.0",
"html-to-image": "^1.11.11",
"react-markdown": "^9.0.1",
"remark-gfm": "^4.0.0",
"react-resizable-panels": "^3.0.5",
"vaul": "^1.1.2"
```

### Build Tools
```json
"vite-plugin-api-routes": "^1.2.6",
"vite-plugin-ssr": "^0.4.85",
"dotenv-local": "^1.0.2"
```

### Email
```json
"nodemailer": "^7.0.11"
```

### GoDaddy Commerce (Optional)
```json
"@godaddy/localizations": "^1",
"@godaddy/react": "^1"
```

### Babel (Build)
```json
"@babel/core": "^7.26.4",
"@babel/types": "^7.26.3"
```

---

## Development Dependencies (32 packages)

### TypeScript
```json
"typescript": "^5.7.2",
"@types/node": "^22.10.2",
"@types/react": "^19.0.2",
"@types/react-dom": "^19.0.2",
"@types/express": "^5.0.3",
"@types/nodemailer": "^7.0.3",
"@types/babel__core": "^7.20.5"
```

### Build Tools
```json
"vite": "^6.4.1",
"@vitejs/plugin-react": "^4.3.4",
"esbuild": "^0.25.12",
"tsx": "^4.20.6"
```

### Rollup Plugins
```json
"@rollup/plugin-commonjs": "^29.0.0",
"@rollup/plugin-json": "^6.1.0",
"@rollup/plugin-node-resolve": "^16.0.3"
```

### Linting & Formatting
```json
"eslint": "^9.16.0",
"@eslint/js": "^9.16.0",
"@typescript-eslint/eslint-plugin": "^8.18.2",
"@typescript-eslint/parser": "^8.18.2",
"eslint-plugin-react": "^7.37.2",
"eslint-plugin-react-hooks": "^5.0.0",
"eslint-plugin-react-refresh": "^0.4.14",
"prettier": "^3.4.2"
```

### Testing
```json
"vitest": "^3.2.4",
"@vitest/ui": "^3.2.4",
"@testing-library/jest-dom": "^6.6.3",
"@testing-library/react": "^16.1.0",
"@testing-library/user-event": "^14.5.2"
```

### CSS
```json
"tailwindcss": "^3.4.17",
"tailwindcss-animate": "^1.0.7",
"autoprefixer": "^10.4.20",
"postcss": "^8.4.49"
```

### Database Tools
```json
"drizzle-kit": "^0.31.6"
```

### Backend
```json
"express": "^5.1.0"
```

---

## Installation Commands

### Install All Dependencies
```bash
npm install
```

### Install Production Only
```bash
npm install --production
```

### Install Specific Package
```bash
npm install <package-name>
```

---

## NPM Scripts

### Development
```bash
npm run dev              # Start development server
npm run preview          # Preview production build
```

### Build
```bash
npm run build            # Build for production
npm run build:vite       # Build with Vite only
npm run bundle           # Bundle server code
```

### Database
```bash
npm run db:generate      # Generate migrations
npm run db:migrate       # Run migrations
```

### Testing
```bash
npm run test             # Run tests
npm run test:ui          # Run tests with UI
npm run test:coverage    # Run tests with coverage
```

### Code Quality
```bash
npm run lint             # Lint code
npm run lint:fix         # Fix linting issues
npm run type-check       # Check TypeScript types
npm run format           # Format code with Prettier
```

### Utilities
```bash
npm run clean            # Clean build artifacts
npm run reset            # Clean and reinstall
npm run create-super-admin  # Create super admin user
npm run icons:generate   # Generate PWA icons
```

### PWA/Android
```bash
npm run build:pwa        # Build PWA
npm run cap:sync         # Sync Capacitor
npm run cap:android      # Open Android Studio
npm run build:android    # Build Android app
```

---

## Package Overrides

```json
"overrides": {
  "cmdk": "^1.1.1",
  "react-day-picker": "^9.9.0"
}
```

These overrides ensure compatibility with React 19.

---

## Installation Notes

### System Requirements
- **Node.js**: v18.17.0 or higher
- **NPM**: v9.0.0 or higher
- **MySQL**: v8.0 or higher (for production)

### First Time Setup
```bash
# 1. Install dependencies
npm install

# 2. Create .env file (see EXPORT_ENVIRONMENT.md)
cp .env.example .env

# 3. Run database migrations
npm run db:migrate

# 4. Create super admin
npm run create-super-admin

# 5. Start development server
npm run dev
```

### Production Setup
```bash
# 1. Install production dependencies only
npm install --production

# 2. Build application
npm run build

# 3. Start with PM2
pm2 start npm --name "bank-mitro" -- start
```

---

## Troubleshooting

### Node Version Issues
```bash
# Check Node version
node --version

# If version is < 18.17.0, upgrade:
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

### NPM Install Errors
```bash
# Clear cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Build Errors
```bash
# Clean and rebuild
npm run clean
npm run build
```

---

**Total Package Size**: ~500MB (node_modules)
**Build Output Size**: ~2-3MB (compressed)
