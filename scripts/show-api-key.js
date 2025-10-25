#!/usr/bin/env node

/**
 * Script to display the Anthropic API key used by Claude Code
 * Usage: node scripts/show-api-key.js
 */

import fs from 'fs';
import path from 'path';
import os from 'os';

function getApiKey() {
  // Method 1: Check environment variable
  if (process.env.ANTHROPIC_API_KEY) {
    return {
      source: 'Environment Variable (ANTHROPIC_API_KEY)',
      key: process.env.ANTHROPIC_API_KEY
    };
  }

  // Method 2: Check Claude Code config file
  const configPaths = [
    path.join(os.homedir(), '.config', 'claude', 'config.json'),
    path.join(os.homedir(), '.claude', 'config.json'),
    path.join(os.homedir(), 'Library', 'Application Support', 'claude', 'config.json'),
  ];

  for (const configPath of configPaths) {
    if (fs.existsSync(configPath)) {
      try {
        const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        if (config.apiKey || config.anthropicApiKey) {
          return {
            source: `Config File (${configPath})`,
            key: config.apiKey || config.anthropicApiKey
          };
        }
      } catch (error) {
        console.error(`Error reading config from ${configPath}:`, error.message);
      }
    }
  }

  return null;
}

function main() {
  console.log('🔍 Searching for Anthropic API Key...\n');

  const result = getApiKey();

  if (result) {
    console.log('✅ API Key Found!\n');
    console.log(`Source: ${result.source}`);
    console.log(`API Key: ${result.key}\n`);

    // Show masked version for security
    const masked = result.key.substring(0, 8) + '...' + result.key.substring(result.key.length - 4);
    console.log(`Masked: ${masked}\n`);
  } else {
    console.log('❌ No API key found.\n');
    console.log('Please ensure you have set your Anthropic API key via:');
    console.log('  1. Environment variable: export ANTHROPIC_API_KEY=your_key');
    console.log('  2. Claude Code configuration file\n');
  }
}

main();
