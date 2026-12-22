# CrickZone

A fresh React + Vite cricket team management UI built from the CrickZone product roadmap.

## Included in this first build
- Responsive premium navy / royal blue / gold dashboard
- Squad cards and basic player statistics
- Match fixtures and recent results
- Leaderboard
- Expenses and Community placeholder screens
- Supabase client dependency and environment variable template

## Run locally
1. Install Node.js (LTS).
2. Extract this project.
3. Run `npm install`
4. Copy `.env.example` to `.env` and fill in your Supabase project URL and anon key when ready.
5. Run `npm run dev`

## GitHub Pages deployment
1. Create a GitHub repository named `criczone`.
2. Upload/commit the project files to the repository root.
3. Run `npm install` then `npm run build`.
4. For automated deployment, configure a GitHub Actions workflow or run `npm run deploy` after setting the correct repository name and publishing permissions.
5. The Vite `base` is currently `/criczone/`. Change it in `vite.config.js` if your repository name differs.

## Important
This first milestone uses illustrative sample data. It does not yet authenticate users or read/write Supabase data. Do not place a Supabase service-role key in frontend code. The next step is to confirm your Supabase project URL, anon key and current schema, then implement Auth, RLS-protected tables and live data.
