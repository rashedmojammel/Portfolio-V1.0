# Internship photos (Experience section)

Real internship / hands-on photos and screenshots used in the Experience section
(`components/sections/Experience.jsx` → `JOURNEY_STEPS`).

## Current photo mapping

| File | Milestone slot |
|------|----------------|
| `Linux.jpg` | 01 · Linux & Server Operations (Rocky Linux 10 `hostnamectl` / `os-release`) |
| `Database Backup and Dump Operation.png` | 02 · Databases, Backups & Recovery (PostgreSQL `pg_dump`) |
| `Jenkins Homepage.png` | 03 · Jenkins CI/CD Automation (`Portfolio-CICD` dashboard) |
| `Burp Suite Professional Dashboard Showing Crawl and Audit Results.png` | 04 · Web Security & Vulnerability Scanning (Burp Suite crawl & audit) |
| `Hardware.jpeg` | 05 · Hardware & Infrastructure Support |

## Notes

- All 5 photos render via `next/image` with a soft blurred backdrop + uncropped `contain`
  foreground in the thumbnail (so terminal text and portrait photos never get cut off).
- Clicking any thumbnail opens the full-size lightbox (`object-fit: contain`) with
  arrow-key / button navigation and `Esc` to close.
- To swap a photo, replace the file and update its `src` in `JOURNEY_STEPS` (spaces in
  filenames are handled automatically by `next/image`).
- Lightbox privacy note: avoid sharing unblurred passwords, internal IPs, or sensitive
  client records publicly.
