# Project audit / requirements

## Source contract content
The supplied agreement contains these sections: TGI service process and student responsibility; COE; Attendance and school rules; Arubaito; financial preparation; student mindset; cancellation note; consent; signature/name/NRC/phone fields.

## Key risk discovered
The original DOCX's layout does not convert consistently in LibreOffice. One PDF conversion produced 2 pages. The extracted source was described as 3 pages. Do not use that conversion as final contract template without approval.

## Flow
Admin chooses intake + seminar date -> creates folder -> Student enters name/NRC/09 phone -> reads contract -> confirms agreement -> signs touchscreen -> reviews data -> generates PDF -> uploads to private Dropbox folder -> reports success only after upload succeeds. If upload fails, keep downloadable PDF and allow retry.

## Data handling
NRC, phone, and signature are sensitive. No analytics, console logging, public shared links, or long-lived browser storage. Restrict Dropbox app scopes. For shared kiosk, reset all form/signature state after each successful or canceled session. Use HTTPS in deployment.

## Recommended file naming
`TGI-<YEAR>-<INTAKE>-<SEQUENCE>_<safe-name>.pdf` (do not include NRC/phone).

## No-backend tradeoffs
A static frontend cannot reliably enforce admin permissions, safely store refresh tokens, issue unique sequence IDs across concurrent clients, maintain tamper-resistant audit trails, or synchronize draft state. Shared station can work for pilot if Dropbox account is connected by staff and access to admin route/device is controlled. Production multi-device should use a small serverless API or backend.
