# Push to GitHub - Quick Steps

## Step 1: Create GitHub Repository

1. Go to [github.com](https://github.com) and sign in
2. Click the **"+"** icon (top right) → **"New repository"**
3. Repository name: `OralApp` (or any name you prefer)
4. Description: "Oral Cancer Detection App with AI Backend"
5. **Make it Public** (or Private - your choice)
6. **DO NOT** check "Initialize with README" or add .gitignore
7. Click **"Create repository"**

## Step 2: Push Your Code

After creating the repository, GitHub will show you commands. Use these:

```powershell
git remote add origin https://github.com/YOUR_USERNAME/OralApp.git
git branch -M main
git push -u origin main
```

**Replace `YOUR_USERNAME` with your actual GitHub username!**

## Step 3: Verify

1. Go to your GitHub repository page
2. You should see all your files there
3. Ready for Railway deployment! 🎉

---

## Next: Deploy to Railway

Once your code is on GitHub, follow `OralScan/DEPLOY_STEP_BY_STEP.md` to deploy to Railway.

