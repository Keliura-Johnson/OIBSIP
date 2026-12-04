# Northstar — Account Workspace

An educational login and account-management demonstration built for the Oasis Infobyte Web Development Level 2 internship.

## Features
- User registration and login flows.
- Input validation and duplicate-account checks.
- Salted PBKDF2 password hashing in the browser.
- Protected dashboard navigation, profile editing, and password change.
- Logout and browser-local session handling.

## Important security note
This is a browser-local learning demo, not production authentication. Account data is stored in browser storage; there is no server-side identity verification, backend session enforcement, or email verification. Do not use real or reused passwords.

## Run locally
```bash
npm install
npm run dev
```

## Live demo
https://secure-simple-authentication-demo-ozjt4u.v2.appdeploy.ai/

## Source
This folder contains the original Vite project source and configuration files.
