#!/bin/bash
# Setup script for local reproduction
# Requires megarepo with effect-utils installed

set -e

MEGAREPO_PATH="$HOME/.megarepo/github.com/overengineeringstudio/effect-utils/refs/heads/main"

if [ ! -d "$MEGAREPO_PATH" ]; then
  echo "Error: effect-utils megarepo checkout not found at:"
  echo "  $MEGAREPO_PATH"
  echo ""
  echo "Please install megarepo and sync effect-utils first:"
  echo "  mr sync effect-utils"
  exit 1
fi

mkdir -p repos
ln -sf "$MEGAREPO_PATH" repos/effect-utils

echo "Setup complete. Run: bun build test.genie.ts"
