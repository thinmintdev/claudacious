#!/bin/bash

# Script to display Anthropic API key
# Usage: ./scripts/show-api-key.sh or bash scripts/show-api-key.sh

echo "🔍 Searching for Anthropic API Key..."
echo ""

FOUND=0

# Check environment variable
if [ -n "$ANTHROPIC_API_KEY" ]; then
    echo "✅ Found in Environment Variable:"
    echo "   $ANTHROPIC_API_KEY"
    echo ""
    FOUND=1
fi

# Check common config locations
CONFIG_PATHS=(
    "$HOME/.config/claude/config.json"
    "$HOME/.config/claude-code/config.json"
    "$HOME/.claude/config.json"
    "$HOME/.claude-code/config.json"
)

for CONFIG_PATH in "${CONFIG_PATHS[@]}"; do
    if [ -f "$CONFIG_PATH" ]; then
        KEY=$(cat "$CONFIG_PATH" | grep -o '"apiKey"[[:space:]]*:[[:space:]]*"[^"]*"' | cut -d'"' -f4)
        if [ -n "$KEY" ]; then
            echo "✅ Found in Config File:"
            echo "   Location: $CONFIG_PATH"
            echo "   Key: $KEY"
            echo ""
            FOUND=1
        fi
    fi
done

# Check .env files
ENV_PATHS=(
    ".env"
    ".env.local"
    "$HOME/.env"
)

for ENV_PATH in "${ENV_PATHS[@]}"; do
    if [ -f "$ENV_PATH" ]; then
        KEY=$(grep "ANTHROPIC_API_KEY" "$ENV_PATH" | cut -d'=' -f2 | tr -d ' "'"'"'')
        if [ -n "$KEY" ]; then
            echo "✅ Found in .env File:"
            echo "   Location: $ENV_PATH"
            echo "   Key: $KEY"
            echo ""
            FOUND=1
        fi
    fi
done

if [ $FOUND -eq 0 ]; then
    echo "❌ No API key found."
    echo ""
    echo "Claude Code might be using:"
    echo "  • System keychain"
    echo "  • OAuth authentication"
    echo "  • Session-based auth"
    echo ""
    echo "To set manually:"
    echo "  export ANTHROPIC_API_KEY=your_key"
fi
