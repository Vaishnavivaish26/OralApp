# Simple Setup - No Backend Required!

Your app is now configured to work with cloud inference. Just follow these 3 steps:

## ✅ Step 1: Deploy Backend (One-Time Setup)

**Choose the easiest option:**

### Railway (Recommended - 2 minutes)

1. Go to [railway.app](https://railway.app) and sign up
2. Click **"New Project"** → **"Deploy from GitHub repo"**
3. Select your repository
4. Railway will auto-detect and deploy your Python backend
5. Add environment variable:
   - **Key**: `HF_API_KEY`
   - **Value**: `YOUR_HF_API_KEY_HERE` (Get from https://huggingface.co/settings/tokens)
6. Copy your app URL (e.g., `https://oral-cancer-backend.railway.app`)

### Render (Alternative)

1. Go to [render.com](https://render.com) and sign up
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Set:
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `python backend_inference_server.py`
5. Add environment variable: `HF_API_KEY` = `YOUR_HF_API_KEY_HERE` (Get from https://huggingface.co/settings/tokens)
6. Deploy and copy your service URL

## ✅ Step 2: Update App Configuration

Open `OralScan/src/services/AIModelService.ts` and find:

```typescript
private readonly CLOUD_BACKEND_URL: string = '';
```

Replace with your deployed URL:

```typescript
private readonly CLOUD_BACKEND_URL: string = 'https://your-app.railway.app';
```

**That's it!** Your API key and model URL are already configured.

## ✅ Step 3: Test

1. Run your React Native app
2. Upload an image
3. It works! 🎉

## Configuration Already Done

✅ **API Key**: Set via environment variable `HF_API_KEY` (Get from https://huggingface.co/settings/tokens)  
✅ **Model URL**: `https://huggingface.co/sneh04/oral-cancer-detection/resolve/main/oral_cancer_model.tflite`  
✅ **Model Repo**: `sneh04/oral-cancer-detection` (MobileNetV2)

## After Deployment

Your app will work:
- ✅ On any device (iOS, Android)
- ✅ After app store deployment
- ✅ No user setup required
- ✅ No local backend needed
- ✅ Works offline (once backend is deployed)

## Need Help?

See `QUICK_DEPLOY.md` for detailed deployment instructions.

