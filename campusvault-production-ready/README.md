# CampusVault

## Publish
1. Netlify: drag this folder (or the zip) onto https://app.netlify.com/drop
   GitHub Pages: upload the folder contents so index.html is at the top of the repo, then Settings > Pages.
2. In Supabase > Authentication > URL Configuration, set Site URL to your new web address.
3. In Supabase, check Row Level Security: every table has it on, and a normal user CANNOT change
   their own `role`, `is_verified` or `banned_at` in `profiles`. The website cannot enforce this.
4. Your founder account is your normal account with role = founder in the `profiles` table.

## Add exams for everyone
Put the PDF in exams/, add a line in js/exams.js (ids are in MODULES.md), publish again.

## What is shared between users
Shared (Supabase): accounts, profiles, follows, referrals, and PDFs listed in js/exams.js.
Saved only in each visitor's browser: posts, chats, Q&A, uploads made in the site, reports,
moderation actions, ads, XP and streaks.
