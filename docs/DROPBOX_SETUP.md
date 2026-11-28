# Dropbox Developer Setup (Prototype)
1. Dropbox App Console: create a scoped app. Prefer App Folder access if it satisfies the storage design; root-level `/2027/...` requires Full Dropbox access and should be approved by the account owner.
2. Enable scopes: `files.content.write`, `files.metadata.read`, `files.metadata.write`, `account_info.read` (used by the connection test). Add no other scopes unless needed.
3. OAuth redirect URI must exactly match: `http://localhost:5173/dropbox-callback` for local testing. For production, add the exact HTTPS URL, e.g. `https://contract.example.com/dropbox-callback`.
4. Copy App Key only; do not put App Secret into frontend.
5. Copy `.env.example` to `.env` and fill `VITE_DROPBOX_APP_KEY`. Keep redirect URI accurate.
6. Restart Vite after changing `.env`: stop with Ctrl+C, then `npm run dev`.
7. Open `/admin`, Connect Dropbox, approve, and test connection.
8. Test creating a seminar folder and uploading a harmless sample PDF. Confirm permissions and that the folder is private.

Browser OAuth PKCE is suitable for a prototype, but not a substitute for staff authentication. Token is in module memory and is lost on page reload. Don't deploy Admin publicly without access protection. If Dropbox App Folder is selected, API paths are relative to the app folder; ensure the configured folder path matches that access mode.
