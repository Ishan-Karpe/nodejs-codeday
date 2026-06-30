# Node.js onboarding server

A simple HTTP server built in Node.js as part of CodeDay Labs Summer Open Source Experience 2026 onboarding.

## What it does
- `/` returns a welcome message
- `/about` returns info about this project
- `/api/time` returns the current server time in JSON

## How to run
```bash
npm install
npm start
```

## Reflections
Built this from the Node.js tutorial, I extended it with a small routing table that is used in real open source backend codebases rather than lots of if else statements so it maps a url to the function then sends a response back to the browser.