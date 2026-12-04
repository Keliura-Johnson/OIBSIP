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

## Live demo
[Open the authentication demo](https://secure-simple-authentication-demo-ozjt4u.v2.appdeploy.ai/)

## Evidence
- [Watch the screen-recorded demo](Evidence/Authentication.mp4)
- [View the project screenshot](Evidence/Screenshot%202026-12-04%20130726.png)
- [Open the complete evidence folder](Evidence/)

## Run locally
```bash
npm install
npm run dev
```

This folder contains the original Vite project source and configuration files.
