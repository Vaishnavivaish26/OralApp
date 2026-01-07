
# Deployment Guide - Cloud Inference Setup

This guide explains how to deploy the oral cancer detection model for cloud inference, eliminating the need for a local backend server.

## Option 1: Deploy Serverless Function (Recommended)

### Deploy to Vercel

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Create `vercel.json`**:
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "api/inference.js",
         "use": "@vercel/node"
       }
     ],
     "routes": [
       {
         "src": "/api/inference",
         "dest": "api/inference.js"
       }
     ]
   }
   ```

3. **Deploy**:
   ```bash
   vercel
   ```

4. **Update `AIModelService.ts`**:
   ```typescript
   private readonly CUSTOM_INFERENCE_URL: string = 'https://your-app.vercel.app/api/inference';
   ```

### Deploy to Netlify

1. **Create `netlify.toml`**:
   ```toml
   [build]
     functions = "api"

   [[redirects]]
     from = "/api/*"
     to = "/.netlify/functions/:splat"
     status = 200
   ```

2. **Deploy**:
   ```bash
   netlify deploy --prod
   ```

### Deploy to AWS Lambda

1. **Package the function**
2. **Upload to Lambda**
3. **Create API Gateway endpoint**
4. **Update `AIModelService.ts` with the API Gateway URL**

## Option 2: Use Hugging Face Inference Endpoints (Paid)

1. **Create Inference Endpoint** on Hugging Face
2. **Deploy your model**
3. **Get endpoint URL**
4. **Update `AIModelService.ts`**:
   ```typescript
   private readonly INFERENCE_API_URL: string = 'https://your-endpoint.hf.space';
   ```

## Option 3: Deploy Python Backend to Cloud (Free Tier Available)

### Deploy to Railway

1. **Create `Procfile`**:
   ```
   web: python backend_inference_server.py
   ```

2. **Create `runtime.txt`**:
   ```
   python-3.10
   ```

3. **Deploy to Railway**:
   - Connect your GitHub repo
   - Railway will auto-detect and deploy

4. **Update `AIModelService.ts`**:
   ```typescript
   private readonly BACKEND_API_URL: string = 'https://your-app.railway.app';
   ```

### Deploy to Render

1. **Create `render.yaml`**:
   ```yaml
   services:
     - type: web
       name: oral-cancer-inference
       env: python
       buildCommand: pip install -r requirements.txt
       startCommand: python backend_inference_server.py
       envVars:
         - key: PORT
           value: 5000
   ```

2. **Deploy to Render**
3. **Update `AIModelService.ts` with Render URL**

### Deploy to Heroku

1. **Create `Procfile`**:
   ```
   web: python backend_inference_server.py
   ```

2. **Deploy**:
   ```bash
   heroku create your-app-name
   git push heroku main
   ```

3. **Update `AIModelService.ts`**:
   ```typescript
   private readonly BACKEND_API_URL: string = 'https://your-app-name.herokuapp.com';
   ```

## Quick Start (Simplest Approach)

For the fastest deployment:

1. **Use Railway or Render** (both have free tiers)
2. **Deploy the Python backend** (`backend_inference_server.py`)
3. **Update `AIModelService.ts`** with your deployed URL
4. **No code changes needed** - just update the URL!

## Configuration

After deployment, update `AIModelService.ts`:

```typescript
// For cloud deployment
private readonly BACKEND_API_URL: string = 'https://your-deployed-url.com';

// Keep your API key (set via environment variable)
private readonly HF_API_KEY: string = process.env.EXPO_PUBLIC_HF_API_KEY || 'YOUR_HF_API_KEY_HERE';
```

## Testing

1. Deploy your backend/inference function
2. Update the URL in `AIModelService.ts`
3. Run your React Native app
4. Test image analysis - it should work without local backend!

## Notes

- **Free Tier**: Railway, Render, and Vercel offer free tiers
- **API Key**: Keep your Hugging Face API key secure
- **Model**: The model will be downloaded automatically on first use
- **Scalability**: Cloud deployment handles multiple users automatically

## Troubleshooting

### "Cannot connect to inference service"
- Check if your deployed service is running
- Verify the URL in `AIModelService.ts`
- Check CORS settings on your deployed service

### "Model loading error"
- Verify Hugging Face API key is correct
- Check if model URL is accessible
- Review deployment logs

### "Timeout errors"
- Increase timeout in your serverless function
- Check if model is loading (may take time on first request)

