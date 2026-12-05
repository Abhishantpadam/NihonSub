#!/bin/bash
set -e

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" >/dev/null 2>&1 && pwd )"
cd "$DIR"

echo "=========================================================="
echo "🎌 NihonSub - Japanese Video Subtitler & Synchronized Player"
echo "=========================================================="

if [ ! -d "node_modules" ]; then
    echo "Installing npm dependencies..."
    npm install
fi

if [ ! -d "dist" ]; then
    echo "Building NihonSub frontend..."
    npm run build
fi

echo "Starting NihonSub server on http://localhost:3000..."
node server.js
