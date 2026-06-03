# Exporting JarvisAscend Repository

This document explains how to create a local repository archive and how to push the repository to GitHub.

## Create a local ZIP archive
Run this from the project root:

```powershell
cd C:\Users\thaluana\Documents\jarvis-ascend
.\export-repo.ps1
```

This creates:
- `JarvisAscend-repo.zip`

The ZIP contains the source files, configuration, and CI workflows, excluding `node_modules` and build artifacts.

## Push to GitHub
If you want the repo on GitHub, do this from the project root:

```powershell
git init
git add .
git commit -m "Initial JarvisAscend export"
git remote add origin https://github.com/YOUR_USERNAME/JarvisAscend.git
git push -u origin main
```

If you already have a GitHub repo, replace the `origin` URL with your repo URL.

## Notes
- I cannot publish to GitHub directly from this environment because there is no existing remote configuration and no authenticated GitHub access.
- The export script is the fastest way to create the repository file on your PC.
