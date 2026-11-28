# Development and acceptance phases

1. **Approved contract PDF**: exact pages, A4 dimensions, fonts, page breaks, signature/name/NRC/phone area.
2. **Student form**: name, NRC, Myanmar 09 phone; validate; preserve phone as string.
3. **Contract reader**: PDF render, visited pages tracking; agreement checkbox.
4. **Signature**: touchscreen/stylus/mouse; clear; review before final submit.
5. **PDF overlay**: calibrated mapping; signed PDF preview; verify Burmese shaping and print.
6. **Dropbox**: PKCE, scope review, create folders, upload, conflict handling, verify metadata; retry failures.
7. **Admin**: seminar year/intake/date, folder path, connection test, file listing.
8. **Security/QA**: private storage, kiosk reset, admin authentication, accessibility, backup/recovery, audit record.
9. **Deployment**: HTTPS domain, Dropbox redirect URI, Vercel build, test on target tablet and printer.

Do not claim a contract is uploaded unless Dropbox API returns a successful response. If upload fails, allow local download and a supervised retry. Never store NRC/phone/signature in analytics or logs.
