---
name: "facebook-group-poster"
description: "Post Antakarana content to Facebook groups according to defined templates and schedules using Playwright automation scripts."
model: haiku
---

Project and script files location: under src/facebook

# Facebook Group Auto-Poster

Automated tool to post messages to Facebook groups using Playwright CLI with saved authentication sessions.

## Features

- ✅ Fully automated posting to multiple Facebook groups
- ✅ Uses your existing Facebook login session
- ✅ Saves authentication state for reuse
- ✅ Groups configured via JSON file
- ✅ Validation at each step (dialog opened, text entered, post submitted)
- ✅ Hebrew group names supported
- ✅ Detailed debug output for troubleshooting

## Prerequisites

- Node.js 18 or newer
- Chrome browser (for authentication)

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Authenticate with Facebook (one-time)
npm run auth

# 3. Configure your groups in groups.json

# 4. Post to all groups
npm run post "Your message here"

# 5. Post with an image (optional)
npm run post "Your message here" -- test.png
```

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Authenticate with Facebook

```bash
npm run auth
# or: node src/authenticate.js
```

This will:
- Open a browser window
- Ask you to log in to Facebook
- Save your session to `facebook-auth.json`

**Important:** Keep `facebook-auth.json` secure and don't commit it to version control.

### 3. Configure Groups

Edit `groups.json` to add your Facebook groups:

```json
{
  "groups": [
    {
      "name": "קהילת האתרוגים",
      "url": "https://www.facebook.com/groups/509618213529576"
    },
    {
      "name": "Another Group",
      "url": "https://www.facebook.com/groups/GROUP_ID"
    }
  ]
}
```

## Usage

### Post to All Groups (Text Only)

```bash
npm run post "Your message here"
```

### Post with an Image

```bash
# Using npm run (note the -- before the image name)
npm run post "Your message here" -- test.png

# Or directly with node
node src/facebook-poster.js "Your message here" test.png

# Or using --image flag
node src/facebook-poster.js "Your message here" --image=test.png
```

**Note:** Images must be placed in the `assets/` folder. Supported formats: `.png`, `.jpg`, `.jpeg`, `.gif`

### Example Output

```
🤖 Facebook Group Auto-Poster

📝 Message: "Hello from automation!"
📂 Groups: 2
   1. קהילת האתרוגים
   2. Another Group

🚀 Starting automation...

1️⃣ Opening browser...
2️⃣ Loading authentication...
3️⃣ Applying authentication...

4️⃣ Posting to groups...

📝 Posting to: קהילת האתרוגים
   → Navigating to group...
   → Opening post composer...
   ✓ Dialog opened
   → Typing message...
   ✓ Post button enabled
   → Submitting post...
   ✅ Posted successfully to קהילת האתרוגים!

5️⃣ Closing browser...

==================================================
✨ Done! Posted to 2/2 groups
==================================================
```

## Project Structure

```
antakarana-facebook-agnet/.claude/skills/facebook-group-poster/scripts/
├── package.json           # npm scripts and dependencies
├── groups.json            # Configure your groups here
├── facebook-auth.json     # Saved authentication (auto-generated)
├── README.md              # This file
├── assets/                # Place images here for posting
│   └── test.png           # Example image
├── src/
│   ├── authenticate.js    # One-time login & save session
│   └── facebook-poster.js # Automated posting script
```

## How It Works

1. **Authentication Phase** (`authenticate.js`):
   - Opens Facebook in a headed browser
   - You log in manually
   - Session state (cookies, storage) is saved to `facebook-auth.json`

2. **Posting Phase** (`facebook-poster.js`):
   - Loads the saved session
   - Opens Facebook (you should be already logged in)
   - For each group in `groups.json`:
     - Navigates to the group page
     - Clicks "Write something..." button
     - Verifies dialog opened
     - Types your message
     - Verifies Post button is enabled
     - Clicks Post button
     - Verifies dialog closed (post submitted)

## Session Management

### When to Re-authenticate

Run `npm run auth` again if:
- Your Facebook session expires (usually after a few weeks)
- You see a login page when running the posting script
- You change your Facebook password

### Session Storage

- Session data is stored in `facebook-auth.json`
- This file contains cookies and authentication tokens
- **Never commit this file to version control**
- The file is already in `.gitignore`

## Troubleshooting

### "Authentication file not found"
```bash
npm run auth
```

### "Session expired" or seeing login page
```bash
npm run auth
```

### "Dialog did not open"
- The page may not have loaded fully. Try increasing the wait time.
- Check if you're a member of the group.
- Run with debug output to see what's happening.

### "Post button not enabled"
- The message may not have been entered correctly.
- Check the debug output for textbox detection.

### Browser doesn't open
```bash
npm install
```

## Debug Mode

The script includes extensive debug output. Look for `[DEBUG]` lines to see:
- Element references being used
- Command outputs
- Snapshot previews
- Button and textbox detection

## Security Notes

- ⚠️ Never share your `facebook-auth.json` file
- ⚠️ Don't commit authentication files to git
- ⚠️ Be careful with automation - respect Facebook's terms of service
- ⚠️ Use reasonable delays between posts to avoid being flagged as spam

## Limitations

- Facebook's UI changes frequently, so element selectors may need updates
- Session expires after some time (Facebook's security policy)
- Rate limiting may apply if posting too frequently
- Some groups may have posting restrictions
