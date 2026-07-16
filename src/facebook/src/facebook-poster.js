#!/usr/bin/env node

/**
 * Automated Facebook Group Poster using playwright-cli
 * 
 * This script automates posting to Facebook groups using playwright-cli.
 * It uses element references for reliable interaction.
 * 
 * Usage: node src/facebook-poster.js "Your message here"
 * 
 * Prerequisites:
 * 1. Run authentication first: node src/authenticate.js
 * 2. Make sure facebook-auth.json exists
 */

import { execSync, spawnSync } from 'child_process';
import { existsSync, readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const SESSION_NAME = 'facebook-session';
const AUTH_STATE_FILE = path.join(__dirname, '..', 'facebook-auth.json');
const GROUPS_FILE = path.join(__dirname, '..', 'groups.json');
const ASSETS_FOLDER = path.join(__dirname, '..', 'assets');

// Load Facebook groups from JSON file
function loadGroups() {
  if (!existsSync(GROUPS_FILE)) {
    console.error('❌ Groups file not found!');
    console.log(`Please create ${GROUPS_FILE} with your groups.`);
    console.log('\nExample format:');
    console.log(JSON.stringify({
      groups: [
        { name: "Group Name", url: "https://www.facebook.com/groups/GROUP_ID" }
      ]
    }, null, 2));
    process.exit(1);
  }
  
  try {
    const data = JSON.parse(readFileSync(GROUPS_FILE, 'utf-8'));
    return data.groups || [];
  } catch (error) {
    console.error('❌ Failed to parse groups.json:', error.message);
    process.exit(1);
  }
}

// Helper function to execute playwright-cli commands
function runCommand(command, description = '', debug = false) {
  if (description) {
    console.log(`   ⚙️  ${description}...`);
  }
  if (debug) {
    console.log(`   [DEBUG] Command: ${command}`);
  }
  try {
    const result = execSync(command, { 
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe'],
      timeout: 30000
    });
    if (debug) {
      console.log(`   [DEBUG] Success. Output length: ${result.length}`);
    }
    return { success: true, output: result };
  } catch (error) {
    console.log(`   [DEBUG] Command failed: ${error.message}`);
    if (error.stdout) {
      console.log(`   [DEBUG] stdout: ${error.stdout.substring(0, 500)}`);
    }
    if (error.stderr) {
      console.log(`   [DEBUG] stderr: ${error.stderr.substring(0, 500)}`);
    }
    return { success: false, error: error.message, output: error.stdout || '' };
  }
}

// Helper function to wait
function sleep(ms) {
  const seconds = Math.ceil(ms / 1000);
  try {
    execSync(`ping -n ${seconds + 1} 127.0.0.1 > nul`, { stdio: 'ignore', shell: true });
  } catch (e) {
    // Ignore errors
  }
}

// Take a snapshot and return the YAML content
function getSnapshot() {
  const result = runCommand(`npx playwright-cli -s=${SESSION_NAME} snapshot`);
  return result.output || '';
}

// Check if dialog is open by looking for "Create post" dialog
function isDialogOpen(snapshot) {
  return snapshot.includes('dialog "Create post"');
}

// Check if Post button is enabled (not disabled)
function isPostButtonEnabled(snapshot) {
  // Look for Post button without [disabled]
  const lines = snapshot.split('\n');
  for (const line of lines) {
    if (line.includes('button "Post"') && !line.includes('[disabled]')) {
      return true;
    }
  }
  return false;
}

// Check if dialog is closed (post submitted)
function isDialogClosed(snapshot) {
  return !snapshot.includes('dialog "Create post"');
}

async function postToGroup(groupUrl, groupName, message, imagePath = null) {
  console.log(`\n📝 Posting to: ${groupName}`);
  console.log(`   URL: ${groupUrl}`);
  if (imagePath) {
    console.log(`   📷 Image: ${path.basename(imagePath)}`);
  }
  
  // Step 1: Navigate to group
  console.log('   → Navigating to group...');
  let result = runCommand(`npx playwright-cli -s=${SESSION_NAME} goto "${groupUrl}"`);
  if (!result.success) {
    console.log(`   ❌ Failed to navigate to group`);
    return false;
  }
  
  // Wait for page to load
  sleep(2000);
  
  // Step 2: Click "Write something..." button
  console.log('   → Opening post composer...');
  
  // First, get a snapshot to find the button's element reference
  console.log('   [DEBUG] Getting snapshot to find button reference...');
  let preSnapshot = getSnapshot();
  
  // Find the element reference for "Write something..." button
  const writeButtonMatch = preSnapshot.match(/button "Write something\.\.\." \[ref=(e\d+)\]/);
  if (!writeButtonMatch) {
    console.log('   ❌ Could not find "Write something..." button in snapshot');
    console.log('   [DEBUG] Snapshot preview:');
    console.log(preSnapshot.substring(0, 1500));
    return false;
  }
  
  const buttonRef = writeButtonMatch[1];
  console.log(`   [DEBUG] Found button with ref=${buttonRef}`);
  
  // Click using the element reference
  result = runCommand(`npx playwright-cli -s=${SESSION_NAME} click ${buttonRef}`, '', true);
  if (!result.success) {
    console.log(`   ❌ Failed to open composer - click command failed`);
    return false;
  }
  console.log('   [DEBUG] Click command succeeded');
  console.log('   [DEBUG] Click output:', result.output.substring(0, 500));
  
  // Wait for dialog to open
  console.log('   [DEBUG] Waiting 1 seconds for dialog...');
  sleep(1000);
  
  // Step 3: Verify dialog opened
  console.log('   [DEBUG] Taking snapshot to verify dialog...');
  let snapshot = getSnapshot();
  
  // Debug: show if dialog text is in snapshot
  if (snapshot.includes('dialog')) {
    console.log('   [DEBUG] Found "dialog" in snapshot');
  }
  if (snapshot.includes('Create post')) {
    console.log('   [DEBUG] Found "Create post" in snapshot');
  }
  
  if (!isDialogOpen(snapshot)) {
    console.log('   ❌ Dialog did not open');
    console.log('   [DEBUG] Snapshot preview (looking for dialog):');
    // Find and show relevant parts
    const lines = snapshot.split('\n');
    const relevantLines = lines.filter(l => 
      l.includes('dialog') || l.includes('Create') || l.includes('Write') || l.includes('textbox')
    );
    console.log(relevantLines.join('\n'));
    return false;
  }
  console.log('   ✓ Dialog opened');
  
  // Step 3.5: Upload image if provided
  if (imagePath) {
    console.log('   → Uploading image...');
    
    // Find the "Photo/video" button
    const photoButtonMatch = snapshot.match(/button "Photo\/video" \[ref=(e\d+)\]/);
    if (!photoButtonMatch) {
      console.log('   ❌ Could not find "Photo/video" button');
      const photoLines = snapshot.split('\n').filter(l => l.includes('Photo') || l.includes('video'));
      console.log('   [DEBUG] Photo-related lines:', photoLines.join('\n'));
      return false;
    }
    
    const photoButtonRef = photoButtonMatch[1];
    console.log(`   [DEBUG] Found Photo/video button with ref=${photoButtonRef}`);
    
    // Click the Photo/video button
    result = runCommand(`npx playwright-cli -s=${SESSION_NAME} click ${photoButtonRef}`, '', true);
    if (!result.success) {
      console.log('   ❌ Failed to click Photo/video button');
      return false;
    }
    
    // Wait for file chooser to be ready
    sleep(1500);
    
    // Upload the file using upload command
    console.log(`   [DEBUG] Uploading file: ${imagePath}`);
    result = runCommand(`npx playwright-cli -s=${SESSION_NAME} upload "${imagePath}"`, '', true);
    if (!result.success) {
      console.log('   [DEBUG] upload failed, output:', result.output);
      return false;
    }
    console.log('   [DEBUG] Upload output:', result.output.substring(0, 300));
    
    // Wait for image to upload and process
    console.log('   [DEBUG] Waiting 2 seconds for image to process...');
    sleep(2000);
    
    // Get fresh snapshot after image upload
    snapshot = getSnapshot();
    console.log('   ✓ Image uploaded');
  }
  
  // Step 4: Type the message into the textbox
  console.log('   → Typing message...');
  
  // Find the active textbox in the dialog (it should be marked [active])
  const activeTextboxMatch = snapshot.match(/textbox \[active\] \[ref=(e\d+)\]/);
  let textboxRef = null;
  
  if (activeTextboxMatch) {
    textboxRef = activeTextboxMatch[1];
    console.log(`   [DEBUG] Found active textbox with ref=${textboxRef}`);
  } else {
    // Try to find any textbox in the dialog area
    // Look for textbox that's NOT "Write a public comment"
    const dialogTextboxMatch = snapshot.match(/textbox \[ref=(e\d+)\]:\s*\n\s*- paragraph/);
    if (dialogTextboxMatch) {
      textboxRef = dialogTextboxMatch[1];
      console.log(`   [DEBUG] Found dialog textbox with ref=${textboxRef}`);
    }
  }
  
  if (!textboxRef) {
    console.log('   ❌ Could not find textbox in dialog');
    console.log('   [DEBUG] Looking for textbox patterns in snapshot...');
    const lines = snapshot.split('\n');
    const textboxLines = lines.filter(l => l.includes('textbox'));
    console.log(textboxLines.join('\n'));
    return false;
  }
  
  // Click the textbox first to focus it, then type into the active element
  result = runCommand(`npx playwright-cli -s=${SESSION_NAME} click ${textboxRef}`, '', true);
  if (!result.success) {
    console.log(`   ❌ Failed to focus textbox`);
    return false;
  }
  sleep(500);

  // Use spawnSync with 'type' (no target) to simulate real keystrokes into the focused element
  // This fires proper keyboard events that Facebook's rich text editor requires
  const fillResult = spawnSync('npx', ['playwright-cli', `-s=${SESSION_NAME}`, 'type', message], {
    encoding: 'utf-8',
    stdio: ['pipe', 'pipe', 'pipe'],
    timeout: 60000,
    shell: true
  });
  result = { success: fillResult.status === 0, output: fillResult.stdout || '' };
  if (!result.success) {
    console.log(`   ❌ Failed to type message`);
    console.log(`   [DEBUG] stderr: ${fillResult.stderr?.substring(0, 300)}`);
    return false;
  }
  console.log('   [DEBUG] Type output:', result.output.substring(0, 300));
  
  // Wait for text to be entered
  sleep(1000);
  
  // Step 5: Verify Post button is enabled
  console.log('   [DEBUG] Taking snapshot to check Post button...');
  snapshot = getSnapshot();
  
  // Debug: show Post button state
  const postButtonLines = snapshot.split('\n').filter(l => l.includes('button "Post"') || l.includes('button [ref=') && l.includes('Post'));
  console.log('   [DEBUG] Post button lines:', postButtonLines.join(' | '));
  
  if (!isPostButtonEnabled(snapshot)) {
    console.log('   ❌ Post button not enabled - message may not have been entered');
    // Check if textbox has content
    const textboxContent = snapshot.split('\n').filter(l => l.includes('textbox') || l.includes('paragraph'));
    console.log('   [DEBUG] Textbox/paragraph lines:', textboxContent.slice(0, 10).join('\n'));
    return false;
  }
  console.log('   ✓ Post button enabled');
  
  // Step 6: Click Post button
  console.log('   → Submitting post...');
  
  // Find the Post button reference (enabled = has no [disabled], may or may not have [cursor=pointer])
  const postButtonMatch = snapshot.match(/button "Post" \[ref=(e\d+)\](?!\s*\[disabled\])/);
  if (!postButtonMatch) {
    console.log('   ❌ Could not find enabled Post button');
    return false;
  }
  
  const postButtonRef = postButtonMatch[1];
  console.log(`   [DEBUG] Found Post button with ref=${postButtonRef}`);
  
  // Click using the element reference
  result = runCommand(`npx playwright-cli -s=${SESSION_NAME} click ${postButtonRef}`, '', true);
  if (!result.success) {
    console.log('   ❌ Failed to click Post button');
    return false;
  }
  console.log('   [DEBUG] Post click output:', result.output.substring(0, 300));
  
  // Wait for post to be submitted
  console.log('   [DEBUG] Waiting 4 seconds for post to submit...');
  sleep(4000);
  
  // Step 7: Verify dialog closed (post submitted)
  console.log('   [DEBUG] Taking final snapshot to verify post submitted...');
  snapshot = getSnapshot();
  
  if (!isDialogClosed(snapshot)) {
    console.log('   ⚠️  Dialog may still be open - post might not have been submitted');
    // Show dialog state
    const dialogLines = snapshot.split('\n').filter(l => l.includes('dialog') || l.includes('Create post'));
    console.log('   [DEBUG] Dialog lines:', dialogLines.join('\n'));
    return false;
  }
  
  console.log(`   ✅ Posted successfully to ${groupName}!`);
  return true;
}

async function main() {
  // Parse arguments - message and optional image
  const args = process.argv.slice(2);
  let message = '';
  let imagePath = null;
  
  // Check for --image= flag or image file as second argument
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--image=')) {
      const imageName = arg.substring(8);
      imagePath = path.join(ASSETS_FOLDER, imageName);
    } else if (!arg.startsWith('--') && (arg.endsWith('.png') || arg.endsWith('.jpg') || arg.endsWith('.jpeg') || arg.endsWith('.gif'))) {
      // Argument is an image file
      imagePath = path.join(ASSETS_FOLDER, arg);
    } else if (!arg.startsWith('--')) {
      // It's part of the message
      message = message ? message + ' ' + arg : arg;
    }
  }
  
  if (!message) {
    console.error('❌ Please provide a message to post');
    console.log('\nUsage: node src/facebook-poster.js "Your message here"');
    console.log('       node src/facebook-poster.js "Your message here" image.png');
    console.log('       node src/facebook-poster.js "Your message here" --image=image.png');
    console.log('   or: npm run post "Your message here"');
    console.log('       npm run post "Your message here" -- image.png\n');
    process.exit(1);
  }
  
  // Validate image if provided
  if (imagePath) {
    if (!existsSync(imagePath)) {
      console.error(`❌ Image file not found: ${imagePath}`);
      console.log(`\nMake sure the image exists in the assets folder:`);
      console.log(`  ${ASSETS_FOLDER}\n`);
      process.exit(1);
    }
  }

  // Load groups from JSON file
  const FACEBOOK_GROUPS = loadGroups();
  
  if (FACEBOOK_GROUPS.length === 0) {
    console.error('❌ No groups configured in groups.json');
    process.exit(1);
  }
  
  console.log('🤖 Facebook Group Auto-Poster\n');
  console.log(`📝 Message: "${message}"`);
  if (imagePath) {
    console.log(`📷 Image: ${path.basename(imagePath)}`);
  }
  console.log(`📂 Groups: ${FACEBOOK_GROUPS.length}`);
  FACEBOOK_GROUPS.forEach((g, i) => console.log(`   ${i + 1}. ${g.name}`));

  // Check if authentication file exists
  if (!existsSync(AUTH_STATE_FILE)) {
    console.error('\n❌ Authentication file not found!');
    console.log('Please run the authentication script first:');
    console.log('  node src/authenticate.js\n');
    process.exit(1);
  }

  console.log('\n🚀 Starting automation...\n');

  try {
    // Step 1: Open browser with persistent session
    console.log('1️⃣ Opening browser...');
    let result = runCommand(
      `npx playwright-cli -s=${SESSION_NAME} open https://www.facebook.com --headed --persistent`,
      'Launching browser'
    );
    
    // Step 2: Load authentication state
    console.log('2️⃣ Loading authentication...');
    result = runCommand(
      `npx playwright-cli -s=${SESSION_NAME} state-load "${AUTH_STATE_FILE}"`,
      'Restoring session'
    );
    
    // Step 3: Refresh to apply authentication
    console.log('3️⃣ Applying authentication...');
    result = runCommand(
      `npx playwright-cli -s=${SESSION_NAME} goto https://www.facebook.com`,
      'Refreshing page'
    );
    
    // Wait for page to load
    sleep(2000);
    
    // Step 4: Post to each group
    console.log('\n4️⃣ Posting to groups...');
    let successCount = 0;
    
    for (const group of FACEBOOK_GROUPS) {
      const success = await postToGroup(group.url, group.name, message, imagePath);
      if (success) successCount++;
      
      // Wait between posts to avoid rate limiting
      if (FACEBOOK_GROUPS.indexOf(group) < FACEBOOK_GROUPS.length - 1) {
        console.log('\n   ⏳ Waiting 5 seconds before next post...');
        sleep(5000);
      }
    }
    
    // Step 5: Close browser
    console.log('\n5️⃣ Closing browser...');
    runCommand(`npx playwright-cli -s=${SESSION_NAME} close`, 'Closing browser');
    
    // Summary
    console.log('\n' + '='.repeat(50));
    console.log(`✨ Done! Posted to ${successCount}/${FACEBOOK_GROUPS.length} groups`);
    console.log('='.repeat(50) + '\n');
    
    if (successCount < FACEBOOK_GROUPS.length) {
      process.exit(1);
    }
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    // Try to close browser on error
    try {
      execSync(`npx playwright-cli -s=${SESSION_NAME} close`, { stdio: 'ignore' });
    } catch (e) {
      // Ignore close errors
    }
    process.exit(1);
  }
}

main();