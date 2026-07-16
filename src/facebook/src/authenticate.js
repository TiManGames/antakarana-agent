#!/usr/bin/env node

/**
 * Facebook Authentication Script
 * 
 * This script helps you log in to Facebook once and save the session state.
 * Run this script first before using the posting automation.
 * 
 * Usage: node src/authenticate.js
 */

import { execSync } from 'child_process';
import { existsSync, mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SESSION_NAME = 'facebook-session';
const AUTH_STATE_FILE = 'facebook-auth.json';

console.log('🔐 Facebook Authentication Setup\n');
console.log('This script will help you log in to Facebook and save your session.\n');

// Ensure data directory exists
const dataDir = path.join(__dirname, '..', 'data');
if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
}

try {
  console.log('📱 Opening Facebook in headed mode...');
  console.log('Please log in to your Facebook account in the browser that opens.\n');
  
  // Open Facebook in headed mode with persistent session
  execSync(`npx playwright-cli -s=${SESSION_NAME} open https://www.facebook.com --headed --persistent`, {
    stdio: 'inherit'
  });

  console.log('\n✅ Browser opened successfully!');
  console.log('\n📋 Next steps:');
  console.log('1. Log in to Facebook in the browser window');
  console.log('2. Once logged in, come back here and press Enter');
  console.log('3. We will save your session state\n');

  // Wait for user confirmation
  await new Promise((resolve) => {
    process.stdin.once('data', resolve);
  });

  console.log('💾 Saving authentication state...');
  
  // Save the storage state - use simple filename to avoid path issues
  execSync(`npx playwright-cli -s=${SESSION_NAME} state-save ${AUTH_STATE_FILE}`, {
    stdio: 'inherit',
    cwd: path.join(__dirname, '..')
  });

  console.log('\n✅ Authentication state saved successfully!');
  console.log(`📁 Session saved to: ${path.join(__dirname, '..', AUTH_STATE_FILE)}`);
  
  // Close the browser
  console.log('\n🔒 Closing browser...');
  execSync(`npx playwright-cli -s=${SESSION_NAME} close`, {
    stdio: 'inherit'
  });

  console.log('\n✨ Setup complete! You can now use the posting script.');
  console.log('Run: npm run post "Your message here"\n');

} catch (error) {
  console.error('\n❌ Error during authentication:', error.message);
  console.log('\nTrying to close browser...');
  try {
    execSync(`npx playwright-cli -s=${SESSION_NAME} close`, { stdio: 'ignore' });
  } catch (e) {
    // Ignore close errors
  }
  process.exit(1);
}