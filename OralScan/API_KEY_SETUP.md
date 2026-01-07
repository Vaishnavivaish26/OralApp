# API Key Setup Guide

## Hugging Face API Key

This app requires a Hugging Face API key to download the model. **Never commit your API key to Git!**

## How to Get Your API Key

1. Go to [https://huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)
2. Sign in to your Hugging Face account (or create one)
3. Click **"New token"**
4. Name it: `OralScan-API-Key`
5. Select **"Read"** permissions
6. Click **"Generate token"**
7. **Copy the token** (starts with `hf_...`)

## Setting the API Key

### For Local Development

**Windows (PowerShell):**
```powershell
$env:HF_API_KEY="your_key_here"
python backend_inference_server.py
```

**Windows (Command Prompt):**
```cmd
set HF_API_KEY=your_key_here
python backend_inference_server.py
```

**Linux/Mac:**
```bash
export HF_API_KEY="your_key_here"
python backend_inference_server.py
```

**Or create a `.env` file:**
```
HF_API_KEY=your_key_here
```

### For Cloud Deployment (Railway/Render/Heroku)

Add the API key as an **Environment Variable**:

- **Key**: `HF_API_KEY`
- **Value**: `your_key_here` (the token you copied)

The backend will automatically use this environment variable.

## Security Notes

⚠️ **IMPORTANT:**
- ✅ Use environment variables
- ✅ Add `.env` to `.gitignore` (already done)
- ❌ Never commit API keys to Git
- ❌ Never share your API key publicly
- ✅ Rotate your key if it's exposed

## Troubleshooting

### "HF_API_KEY environment variable is required"
- Make sure you set the environment variable before running the server
- Check that the variable name is exactly `HF_API_KEY` (case-sensitive)
- For cloud deployment, verify the environment variable is set in your platform's settings

### "Failed to download model"
- Verify your API key is correct
- Check that the token has "Read" permissions
- Ensure you're connected to the internet

