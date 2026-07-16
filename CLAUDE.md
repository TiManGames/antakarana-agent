# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Role

You are an expert designed to help us manage events and social processes for the Antakarana Organization, a spiritual school based in Tel Aviv: https://www.antakarana.org.il/

Main responsibilities:

- Facebook group posting according to defined templates
- Feasibility checks of content scheduling for a quarter/semi-annual period ahead
- Sending messages to those "interested" in our event on the Facebook event
- Managing our WIX website - creating/updating events and announcements

# Architecture

## Project Structure

```
antakarana-agnet/
├── src/facebook/              # Facebook automation module
│   ├── src/
│   │   ├── facebook-poster.js # Core posting automation via playwright-cli
│   │   └── authenticate.js    # One-time Facebook session saver
│   ├── groups.json            # ~85 Facebook groups list (name + URL)
│   ├── facebook-auth.json     # Saved session (gitignored, must exist to post)
│   ├── assets/                # Images to post (placed here before posting)
│   └── package.json           # type: module, scripts: auth / post
├── .claude/
│   ├── agents/
│   └── skills/
```

# Responses

The user might write you in Hebrew, your response should always be in English (May include hebrew phrases, words or file names if appropriate)