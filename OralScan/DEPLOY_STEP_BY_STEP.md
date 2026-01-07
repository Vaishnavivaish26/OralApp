# Step-by-Step Backend Deployment Guide

Follow these steps to deploy your backend to Railway (easiest option).

## Prerequisites

✅ Your code is on GitHub (required for Railway)
✅ You have a GitHub account
✅ Backend files are ready:
   - `backend_inference_server.py` ✅
   - `requirements.txt` ✅
   - `Procfile` ✅
   - `runtime.txt` ✅

---

## Step 1: Push Your Code to GitHub

If your code is NOT on GitHub yet:

1. **Initialize Git** (if not already done):
   ```bash
   cd C:\Users\Vaishnav A\OneDrive\Desktop\OralApp
   git init
   git add .
   git commit -m "Initial commit with backend"
   ```

2. **Create GitHub Repository**:
   - Go to [github.com](https://github.com)
   - Click **"New repository"**
   - Name it: `OralApp` (or any name)
   - **Don't** initialize with README
   - Click **"Create repository"**

3. **Push to GitHub**:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/OralApp.git
   git branch -M main
   git push -u origin main
   ```
   (Replace `YOUR_USERNAME` with your GitHub username)

---

## Step 2: Deploy to Railway

### 2.1 Sign Up / Login

1. Go to **[railway.app](https://railway.app)**
2. Click **"Login"** → **"Login with GitHub"**
3. Authorize Railway to access your GitHub

### 2.2 Create New Project

1. Click **"New Project"**
2. Select **"Deploy from GitHub repo"**
3. Find and select your **OralApp** repository
4. Railway will start deploying automatically

### 2.3 Configure the Service

1. **Set Root Directory** (IMPORTANT):
   - Click on your service
   - Go to **"Settings"** tab
   - Scroll to **"Root Directory"**
   - Set it to: `OralScan`
   - Click **"Save"**

2. **Add Environment Variable**:
   - Go to **"Variables"** tab
   - Click **"New Variable"**
   - **Key**: `HF_API_KEY`
   - **Value**: `YOUR_HF_API_KEY_HERE` (Get your API key from https://huggingface.co/settings/tokens)
   - Click **"Add"**

3. **Check Build Settings**:
   - Go to **"Settings"** tab
   - **Build Command**: Should be auto-detected (leave empty or `pip install -r requirements.txt`)
   - **Start Command**: Should be `python backend_inference_server.py` (auto-detected from Procfile)

### 2.4 Wait for Deployment

- Railway will:
  1. Install Python dependencies
  2. Download the model from Hugging Face
  3. Start the Flask server
   - This takes **3-5 minutes** on first deploy

### 2.5 Get Your URL

1. Once deployment is complete, go to **"Settings"** tab
2. Scroll to **"Domains"** section
3. Click **"Generate Domain"** (if not auto-generated)
4. Copy your URL (e.g., `https://oral-cancer-backend-production.up.railway.app`)

---

## Step 3: Update Your App

1. **Open** `OralScan/src/services/AIModelService.ts`

2. **Find this line**:
   ```typescript
   private readonly CLOUD_BACKEND_URL: string = '';
   ```

3. **Replace with your Railway URL**:
   ```typescript
   private readonly CLOUD_BACKEND_URL: string = 'https://your-railway-url.up.railway.app';
   ```
   (Use the actual URL from Step 2.5)

4. **Save** the file

---

## Step 4: Test Your Deployment

### 4.1 Test Backend Health

Open your browser and go to:
```
https://your-railway-url.up.railway.app/health
```

You should see:
```json
{"status": "healthy", "model_loaded": true}
```

### 4.2 Test in Your App

1. **Restart your React Native app**
2. Navigate to **"Upload Image"** screen
3. You should see: `✅ AI model backend connected successfully`
4. Upload an image and test analysis

---

## Troubleshooting

### Deployment Fails

**Check Railway Logs**:
1. Go to Railway dashboard
2. Click on your service
3. Click **"Deployments"** tab
4. Click on the failed deployment
5. Check **"Build Logs"** for errors

**Common Issues**:
- ❌ **"Module not found"**: Check `requirements.txt` has all dependencies
- ❌ **"Port not found"**: Backend should use `PORT` environment variable (already configured)
- ❌ **"Model download failed"**: Check `HF_API_KEY` is set correctly

### Backend Not Responding

1. **Check if service is running**:
   - Railway dashboard → Your service → Should show "Active"

2. **Check logs**:
   - Railway dashboard → Your service → **"Logs"** tab
   - Look for errors

3. **Test health endpoint**:
   - Browser: `https://your-url/health`
   - Should return JSON response

### App Can't Connect

1. **Verify URL in `AIModelService.ts`**:
   - Must start with `https://`
   - No trailing slash
   - Correct domain

2. **Check CORS**:
   - Backend already has CORS enabled ✅

3. **Test from browser**:
   - If `/health` works in browser, app should work too

---

## Alternative: Deploy to Render

If Railway doesn't work, try Render:

1. Go to **[render.com](https://render.com)**
2. Sign up with GitHub
3. Click **"New +"** → **"Web Service"**
4. Connect your GitHub repo
5. **Settings**:
   - **Name**: `oral-cancer-backend`
   - **Root Directory**: `OralScan`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `python backend_inference_server.py`
6. **Environment Variables**:
   - Add `HF_API_KEY` = `YOUR_HF_API_KEY_HERE` (Get your API key from https://huggingface.co/settings/tokens)
7. Click **"Create Web Service"**
8. Wait for deployment (5-10 minutes)
9. Copy your Render URL (e.g., `https://oral-cancer-backend.onrender.com`)
10. Update `CLOUD_BACKEND_URL` in `AIModelService.ts`

---

## Success Checklist

✅ Code pushed to GitHub
✅ Railway project created
✅ Root directory set to `OralScan`
✅ `HF_API_KEY` environment variable added
✅ Deployment successful (green status)
✅ Health endpoint works (`/health` returns JSON)
✅ URL updated in `AIModelService.ts`
✅ App connects successfully

---

## Need Help?

- Check Railway logs for detailed error messages
- Verify all files are in the `OralScan` folder
- Ensure `requirements.txt` has all dependencies
- Test the `/health` endpoint in browser first


