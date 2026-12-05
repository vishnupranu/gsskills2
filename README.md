# gsskills

Repository containing the `responsive-course-platform-development (2).zip` project archive and setup instructions.

## Quick Setup & Build (Windows)

Save the script below as `build.cmd` in your working folder and run it to clone the repository, extract the archive, install dependencies, and build the project automatically:

```bat
@echo off
setlocal

echo [1/4] Cloning repository...
git clone https://github.com/vishnupranu/gsskills.git
cd gsskills || exit /b 1

echo [2/4] Extracting archive...
tar -xf "responsive-course-platform-development (2).zip"
if exist "responsive-course-platform-development" cd "responsive-course-platform-development"

echo [3/4] Installing dependencies...
if exist "package.json" (
    call npm install
    echo [4/4] Building project...
    call npm run build
) else (
    echo No package.json found in root. Check extracted folder structure.
)

echo Done.
pause
```

## Manual Steps (Git Bash / MINGW64)

Clone the repository:

```bash
git clone https://github.com/vishnupranu/gsskills.git
cd gsskills
```

Extract the project archive:

```bash
unzip "responsive-course-platform-development (2).zip" -d ./project
cd project
```

Install dependencies and build:

```bash
npm install
npm run build
```

Run locally (development mode):

```bash
npm run dev
```
