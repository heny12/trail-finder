#!/bin/bash
set -e

if [ ! -f data/processed_trails.json ]; then
  echo "Preprocessing trail data..."
  node scripts/preprocess-trails.js
else
  echo "Processed trail data already exists, skipping preprocessing."
  echo "Run 'npm run preprocess-trails' to regenerate."
fi

npm run dev
