# Quick Deployment Guide - 5 Minutes Setup

Deploy your backend once, and your app will work everywhere (iOS, Android, Web) without any local setup!

## Step 1: Deploy Backend (Choose One)

### Option A: Railway (Easiest - Recommended) ⭐

1. **Go to** [railway.app](https://railway.app)
2. **Sign up** with GitHub
3. **New Project** → **Deploy from GitHub repo**
4. **Select your repo** and **OralScan** folder
5. **Add Environment Variable**:
   - Key: `HF_API_KEY`
   - Value: `YOUR_HF_API_KEY_HERE` (Get from https://huggingface.co/settings/tokens)
6. **Deploy** - Railway auto-detects Python and runs `backend_inference_server.py`
7. **Copy your app URL** (e.g., `https://oral-cancer-backend.railway.app`)

### Option B: Render (Free Tier)

1. **Go to** [render.com](https://render.com)
2. **New** → **Web Service**
3. **Connect GitHub** repo
4. **Settings**:
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `python backend_inference_server.py`
   - Environment: `Python 3`
5. **Add Environment Variable**:
   - `HF_API_KEY` = `YOUR_HF_API_KEY_HERE` (Get from https://huggingface.co/settings/tokens)
6. **Deploy** and **copy your service URL**

### Option C: Heroku (Free Tier Available)

1. **Install Heroku CLI**: `npm i -g heroku-cli`
2. **Login**: `heroku login`
3. **Create app**: `heroku create oral-cancer-backend`
4. **Set config**: `heroku config:set HF_API_KEY=YOUR_HF_API_KEY_HERE` (Get from https://huggingface.co/settings/tokens)
5. **Deploy**: `git push heroku main`
6. **Copy your app URL**

## Step 2: Update Your App

1. **Open** `OralScan/src/services/AIModelService.ts`
2. **Find** this line:
   ```typescript
   private readonly CLOUD_BACKEND_URL: string = '';
   ```
3. **Replace** with your deployed URL:
   ```typescript
   private readonly CLOUD_BACKEND_URL: string = 'https://your-app.railway.app';
   ```
   (Use your actual URL from Step 1)

4. **Save** the file

## Step 3: Test

1. **Run your React Native app**
2. **Navigate to Upload Image**
3. **Upload an image**
4. **Click "Start AI Analysis"**
5. **It should work!** 🎉

## That's It!

Your app now works:
- ✅ On iOS devices
- ✅ On Android devices  
- ✅ On emulators/simulators
- ✅ After deployment
- ✅ No local backend needed
- ✅ No user setup required

## Troubleshooting

### "Cannot connect to backend"
- Check if your deployed backend is running
- Verify the URL in `AIModelService.ts` is correct
- Test the URL in browser: `https://your-url.com/health`

### "Model download failed"
- Check if `HF_API_KEY` is set in your cloud service
- Verify the API key is correct
- Check deployment logs

### Backend shows errors
- Check deployment logs
- Ensure Python 3.7+ is used
- Verify all dependencies are installed

## Free Tier Limits

- **Railway**: $5 free credit/month
- **Render**: Free tier available (sleeps after 15 min inactivity)
- **Heroku**: Paid plans only (free tier discontinued)

**Recommendation**: Use Railway for production, Render for testing.

## Need Help?

Check `DEPLOYMENT_GUIDE.md` for detailed instructions.

