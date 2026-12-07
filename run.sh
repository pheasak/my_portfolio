#!/usr/bin/env bash
set -euo pipefail

# Navigate to the project root (directory where this script lives)
cd "$(dirname "$0")"

# Install dependencies if node_modules does not exist
if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install
fi

MODE="${1:-dev}"

case "$MODE" in
  build)
    echo "Building production bundle into dist/..."
    npm run build
    ;;
  dev|start|"")
    echo "Starting Webpack dev server at http://localhost:3000 ..."
    npm start
    ;;
  *)
    echo "Usage: ./run.sh [dev|build]"
    exit 1
    ;;
esac
