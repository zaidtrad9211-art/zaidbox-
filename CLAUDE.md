# Tarrad Office app

Arabic (RTL) case-tracking app for a lawyer's office, Capacitor Android wrapper around the web app in `app/`. It holds real client IDs, medical and legal documents on the phone, so treat all data as sensitive: fake data only in tests, never print or commit real records.

- Run `bash scripts/check.sh` before finishing. In cloud sessions a Stop hook runs it for you; fix the cause when it fails, do not edit the checks.
- If you change any file under `app/` except `sw.js`, bump `VERSION` in `app/sw.js`. Phones cache the app, and without the bump they keep running the old copy.
- Every push to `main` builds and publishes an APK release to the lawyer's phone (`.github/workflows/android.yml`). Land changes through a PR so the check runs first.
- Signing keys live in GitHub secrets and `_keys-private/` (git-ignored). Never read, print or commit them.
- User-facing text and `معلومات-التطبيق.md` are in Jordanian Arabic, written for a non-technical reader.
