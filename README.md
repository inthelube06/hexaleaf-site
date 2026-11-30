# heartkeptbible.com (draft, not published)

Heartkept website for GitHub Pages (repo inthelube06/hexaleaf-site, served from main). Updated Nov 30, 2026.

## What's here
- `/` home, `/privacy/`, `/support/`, `404.html`
- `/v/?r=JHN.3.16-18&t=ESV` shared-passage page. Shows the Berean Standard Bible (public domain) only, loaded in the visitor's browser from the Free Use Bible API (bible.helloao.org). Never shows ESV or NIV text.
- `/.well-known/apple-app-site-association` ties `/v` links to the app (Team ID X3MM64ZZA8, bundle com.travisporter.studybible).
- `.nojekyll` must stay, or GitHub Pages won't serve `/.well-known/`.
- `CNAME` is heartkeptbible.com.

## Changes from the Nov 19 draft
- Domain and email: heartkeptbible.app -> heartkeptbible.com, support@heartkeptbible.com
- Heartkept palette (slate, gold, cream) and serif headings in style.css
- Removed Apple Intelligence wording (AI features were removed from the app), Brenton Septuagint and the "optional subscription" line; added ESV
- New: verse-link page, association file, share-a-verse text on home, support and privacy, ESV API and helloao lines in privacy, app icon for link previews

## Publishing (needs Travis's yes)
1. Copy these files over the repo root (keep .git), commit, push to main.
2. GoDaddy DNS for heartkeptbible.com: A @ -> 185.199.108.153 / .109.153 / .110.153 / .111.153; CNAME www -> inthelube06.github.io. Keep iCloud MX/TXT.
3. GitHub Settings > Pages: custom domain heartkeptbible.com, then Enforce HTTPS.
4. hexaleaf.app stops serving the site once the custom domain changes: forward it to https://heartkeptbible.com at GoDaddy, and update App Store Connect / TestFlight privacy and support URLs to https://heartkeptbible.com/privacy/ and /support/.

App-side notes: /mnt/project-files/heartkept-verse-links/xcode-verse-links-notes.md
