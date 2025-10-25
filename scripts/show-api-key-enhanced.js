#!/usr/bin/env node

/**
 * Enhanced script to display the Anthropic API key used by Claude Code
 * Checks multiple possible locations
 * Usage: node scripts/show-api-key-enhanced.js
 */

import fs from 'fs';
import path from 'path';
import os from 'os';
import { execSync } from 'child_process';

function getApiKey() {
  const results = [];

  // Method 1: Check environment variable
  if (process.env.ANTHROPIC_API_KEY) {
    results.push({
      source: 'Environment Variable (ANTHROPIC_API_KEY)',
      key: process.env.ANTHROPIC_API_KEY,
      found: true
    });
  }

  // Method 2: Check common Claude Code config locations
  const configPaths = [
    path.join(os.homedir(), '.config', 'claude', 'config.json'),
    path.join(os.homedir(), '.config', 'claude-code', 'config.json'),
    path.join(os.homedir(), '.claude', 'config.json'),
    path.join(os.homedir(), '.claude-code', 'config.json'),
    path.join(os.homedir(), 'Library', 'Application Support', 'claude', 'config.json'),
    path.join(os.homedir(), 'Library', 'Application Support', 'claude-code', 'config.json'),
  ];

  for (const configPath of configPaths) {
    if (fs.existsSync(configPath)) {
      try {
        const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        if (config.apiKey || config.anthropicApiKey || config.ANTHROPIC_API_KEY) {
          results.push({
            source: `Config File (${configPath})`,
            key: config.apiKey || config.anthropicApiKey || config.ANTHROPIC_API_KEY,
            found: true
          });
        }
      } catch (error) {
        console.error(`Error reading config from ${configPath}:`, error.message);
      }
    }
  }

  // Method 3: Check .env files
  const envPaths = [
    path.join(process.cwd(), '.env'),
    path.join(process.cwd(), '.env.local'),
    path.join(os.homedir(), '.env'),
  ];

  for (const envPath of envPaths) {
    if (fs.existsSync(envPath)) {
      try {
        const envContent = fs.readFileSync(envPath, 'utf8');
        const match = envContent.match(/ANTHROPIC_API_KEY\s*=\s*(.+)/);
        if (match) {
          results.push({
            source: `Env File (${envPath})`,
            key: match[1].trim().replace(/["']/g, ''),
            found: true
          });
        }
      } catch (error) {
        console.error(`Error reading env from ${envPath}:`, error.message);
      }
    }
  }

  // Method 4: Check if it's in shell environment
  try {
    const shellKey = execSync('echo $ANTHROPIC_API_KEY', { encoding: 'utf8' }).trim();
    if (shellKey) {
      results.push({
        source: 'Shell Environment',
        key: shellKey,
        found: true
      });
    }
  } catch (error) {
    // Ignore
  }

  return results;
}

function maskKey(key) {
  if (!key || key.length < 12) return '***';
  return key.substring(0, 8) + '...' + key.substring(key.length - 4);
}

function main() {
  console.log('🔍 Searching for Anthropic API Key in multiple locations...\n');

  const results = getApiKey();

  if (results.length > 0) {
    console.log(`✅ Found ${results.length} API key(s)!\n`);

    results.forEach((result, index) => {
      console.log(`[${index + 1}] Source: ${result.source}`);
      console.log(`    Full Key: ${result.key}`);
      console.log(`    Masked: ${maskKey(result.key)}\n`);
    });
  } else {
    console.log('❌ No API key found in any location.\n');
    console.log('Claude Code may be using one of these methods:');
    console.log('  1. System keychain/credential manager');
    console.log('  2. OAuth token (no static API key)');
    console.log('  3. Session-based authentication\n');
    console.log('To set an API key manually:');
    console.log('  export ANTHROPIC_API_KEY=your_key_here');
    console.log('  or add it to ~/.config/claude/config.json\n');
  }

  // Also check what auth methods Claude Code might be using
  console.log('📋 Additional Information:');
  console.log(`   Home Directory: ${os.homedir()}`);
  console.log(`   Current Directory: ${process.cwd()}`);
  console.log(`   Platform: ${os.platform()}`);
}

main();
