#!/bin/bash
# Create project archive

echo "Creating Bank Mitro project archive..."

# Create archive name with timestamp
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
ARCHIVE_NAME="bank-mitro-${TIMESTAMP}.tar.gz"

# Files and directories to include
tar -czf "${ARCHIVE_NAME}" \
  --exclude='node_modules' \
  --exclude='dist' \
  --exclude='.git' \
  --exclude='*.log' \
  --exclude='.env' \
  src/ \
  public/ \
  docs/ \
  scripts/ \
  drizzle/ \
  package.json \
  package-lock.json \
  tsconfig.json \
  vite.config.ts \
  tailwind.config.js \
  postcss.config.js \
  drizzle.config.ts \
  capacitor.config.ts \
  README.md

echo "✅ Archive created: ${ARCHIVE_NAME}"
echo "📦 Size: $(du -h ${ARCHIVE_NAME} | cut -f1)"
echo ""
echo "To extract:"
echo "  tar -xzf ${ARCHIVE_NAME}"
