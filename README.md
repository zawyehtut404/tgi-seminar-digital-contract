# TGI Digital Contract (Prototype)

React + Vite frontend for a supervised seminar signing station. It is **not production-ready** until the approved PDF template, font, field coordinates, Dropbox app configuration, and access controls are verified.

## Requirements
- Node.js LTS (Node 20+ recommended)
- npm

## Install and run
```powershell
npm install
npm run dev
```
Open the URL printed by Vite (usually http://localhost:5173). Admin: `/admin`; signing station: `/sign`.

## Setup the contract template
1. Obtain the approved final PDF from TGI (do not convert the DOCX and assume the layout is approved).
2. Copy it to `public/templates/TGI_Original_Contract.pdf`.
3. Add a Myanmar font file, e.g. `NotoSansMyanmar-Regular.ttf`, to `public/fonts/`. Confirm font licensing before bundling.
4. Configure `src/config/appConfig.js` `PDF_FIELDS` using coordinates measured from this exact PDF. PDF coordinates are points, origin bottom-left, and `pageIndex` is zero-based.
5. Test generated contracts with Burmese names, NRC, phone, signatures, and print at 100% on A4. Current coordinates are placeholders.

## Dropbox OAuth setup
See `docs/DROPBOX_SETUP.md`. Create a Dropbox scoped app, enable scopes required by the API calls, add redirect URI `http://localhost:5173/dropbox-callback`, and set App Key in `.env` (copy `.env.example` to `.env`). Never put an App Secret in frontend code.

## Current limits
- No server/backend, no durable database, no protected Admin login.
- Dropbox access token remains in JS memory; refresh requires reconnect.
- Seminar settings are saved in localStorage on this device only.
- No concurrency-safe sequence IDs; ID uses timestamp-derived suffix.
- PDF template coordinates and Burmese text embedding require validation.
- Do not expose public Dropbox links. Use restricted folder permissions.

For pilot use only with staff supervision and a dedicated Dropbox account/folder. Production multi-device use should add a secure serverless/backend service.
