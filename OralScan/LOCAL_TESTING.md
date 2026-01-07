# Local Testing Guide

## Quick Start: Test AI Model Locally

### Step 1: Start the Backend Server

Open a **new terminal/command prompt** and run:

```bash
cd OralScan
python backend_inference_server.py
```

**Expected Output:**
```
Starting Oral Cancer Detection Inference Server...
Model URL: https://huggingface.co/sneh04/oral-cancer-detection/resolve/main/oral_cancer_model.tflite
HF API Key: Configured
Loading model...
Downloading model from https://huggingface.co/sneh04/oral-cancer-detection/resolve/main/oral_cancer_model.tflite...
Model downloaded successfully: oral_cancer_model.tflite
Model loaded successfully
Server ready! Listening on port 5000
```

### Step 2: Test the Backend (Optional)

In another terminal, test if the server is running:

```bash
curl http://localhost:5000/health
```

Should return:
```json
{"status": "healthy", "model_loaded": true}
```

### Step 3: Configure Your App for Local Testing

**For Android Emulator:**
- The app should automatically connect to `http://localhost:5000`
- If it doesn't work, update `AIModelService.ts`:
  ```typescript
  private readonly LOCAL_BACKEND_URL: string = 'http://10.0.2.2:5000'; // Android emulator
  ```

**For Physical Android Device:**
1. Find your computer's IP address:
   - **Windows**: Run `ipconfig` in Command Prompt
   - Look for "IPv4 Address" (e.g., `192.168.1.100`)
   
2. Update `AIModelService.ts`:
   ```typescript
   private readonly LOCAL_BACKEND_URL: string = 'http://192.168.1.100:5000'; // Your IP
   ```

3. Make sure your phone and computer are on the **same Wi-Fi network**

**For iOS Simulator:**
- Use `http://localhost:5000` (should work automatically)

**For Physical iOS Device:**
- Same as Android physical device (use your computer's IP address)

### Step 4: Restart Your App

After updating the URL, restart your React Native app:

```bash
# Stop the app (Ctrl+C)
# Then restart
npm start
# Or
npx expo start
```

### Step 5: Test in App

1. Navigate to "Upload Image" screen
2. You should see: `✅ AI model backend connected successfully`
3. Select/take a photo
4. Select a patient
5. Click "Start AI Analysis"
6. Should work! 🎉

---

## Troubleshooting

### "Cannot connect to backend"
- ✅ Make sure backend server is running (`python backend_inference_server.py`)
- ✅ Check if port 5000 is available
- ✅ For physical devices, verify IP address is correct
- ✅ Ensure both devices are on same Wi-Fi network
- ✅ Check firewall settings (allow port 5000)

### "Model download failed"
- ✅ Check internet connection
- ✅ Verify Hugging Face API key is correct
- ✅ Check if model URL is accessible in browser

### "Backend server error"
- ✅ Check Python server logs for detailed errors
- ✅ Ensure TensorFlow is installed: `pip install tensorflow`
- ✅ Verify Python version: `python --version` (should be 3.7+)

### Still having issues?
- Check the backend server terminal for error messages
- Verify the model downloaded successfully (check for `oral_cancer_model.tflite` file)
- Test the `/health` endpoint in browser: `http://localhost:5000/health`

