# gsskills

Repository containing the `responsive-course-platform-development (2).zip` project archive and setup instructions.

## Quick Setup & Build (Windows)

Save the script below as `build.cmd` in your working folder and run it to clone the repository, extract the archive, install dependencies, and build the project automatically:

```bat
@echo off
setlocal

echo [1/4] Cloning repository...
git clone [https://github.com/vishnupranu/gsskills.git](https://github.com/vishnupranu/gsskills.git)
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
