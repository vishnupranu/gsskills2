Here is the updated `README.md` with clean Markdown and an automated Windows setup & build script (`build.cmd`) that initializes Supabase, installs dependencies, and builds the app without requiring Bolt tokens:

```markdown
# GS Academy (`gsskills2`)

Production-ready React + Vite + Supabase learning platform with Universal RBAC (Roles & Permissions) and an integrated Credit System.

## Automated Setup & Build (Windows)

Save the script below as `build.cmd` inside your project folder and run it to install dependencies, initialize the local Supabase backend, run type-checks, and generate the production build automatically:

```bat
@echo off
setlocal

echo [1/5] Cleaning conflicting lockfiles and installing dependencies...
if exist pnpm-lock.yaml del /f /q pnpm-lock.yaml
call npm install
call npm install @supabase/supabase-js

echo [2/5] Initializing Supabase database schema...
if not exist supabase mkdir supabase
if not exist supabase\migrations mkdir supabase\migrations
call npx supabase init --force

echo [3/5] Running TypeScript type-check...
call npm run typecheck

echo [4/5] Building production bundle...
call npm run build

echo [5/5] Build complete! Output ready in /dist
pause

```

## Manual Steps (Git Bash / MINGW64)

1. **Clone the repository:**
```bash
git clone [https://github.com/vishnupranu/gsskills2.git](https://github.com/vishnupranu/gsskills2.git)
cd gsskills2

```


2. **Install dependencies:**
```bash
rm -f pnpm-lock.yaml
npm install
npm install @supabase/supabase-js

```


3. **Configure environment variables:**
Copy `.env.example` to `.env` and add your Supabase credentials:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

```


4. **Apply Database Migrations (RBAC + Credits + Courses):**
Run your SQL schema migration in the Supabase SQL Editor or via CLI:
```bash
npx supabase db push

```


5. **Build & Run:**
```bash
npm run typecheck && npm run build
npm run dev

```



```

<FollowUp label="Want me to generate the complete SQL migration file for Supabase RBAC, Credits, and Courses next?" query="Generate the complete SQL migration file for Supabase with Universal RBAC roles/permissions, Credit System RPCs, and Courses tables."/>

```