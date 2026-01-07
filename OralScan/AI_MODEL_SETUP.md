# AI Model Setup Guide

This guide will help you set up the MobileNetV2 model for oral cancer detection.

## Model Information

- **Model**: MobileNetV2 (trained for oral cancer detection)
- **Source**: [Hugging Face - sneh04/oral-cancer-detection](https://huggingface.co/sneh04/oral-cancer-detection)
- **Format**: TensorFlow Lite (.tflite)
- **Size**: ~3-5 MB (varies based on model configuration)
- **Classes**: 3 (normal, suspicious, malignant)
- **Input Size**: 224x224 RGB images

## Prerequisites

1. **Python 3.7+** installed on your computer
2. **Required Python packages**:
   ```bash
   pip install flask flask-cors tensorflow pillow numpy requests
   ```

## Setup Steps

### 1. Install Python Dependencies

Navigate to the `OralScan` directory and install required packages:

```bash
cd OralScan
pip install flask flask-cors tensorflow pillow numpy requests
```

### 2. Start the Backend Server

Run the inference server:

```bash
python backend_inference_server.py
```

You should see:
```
Starting Oral Cancer Detection Inference Server...
Loading model...
Downloading model from https://huggingface.co/sneh04/oral-cancer-detection/resolve/main/oral_cancer_model.tflite...
Model downloaded successfully: oral_cancer_model.tflite
Model loaded successfully
Server ready! Listening on http://localhost:5000
```

**Note**: The model will be downloaded automatically on first run using your Hugging Face API key.

### 3. Configure the React Native App

The app is already configured to connect to `http://localhost:5000` by default.

**For Physical Devices (iOS/Android):**

If you're testing on a physical device, you need to:

1. Find your computer's IP address:
   - **Windows**: Run `ipconfig` in Command Prompt, look for IPv4 Address
   - **Mac/Linux**: Run `ifconfig` or `ip addr`, look for inet address

2. Update `AIModelService.ts`:
   ```typescript
   private readonly BACKEND_API_URL: string = 'http://YOUR_IP_ADDRESS:5000';
   ```
   Replace `YOUR_IP_ADDRESS` with your actual IP (e.g., `192.168.1.100`)

3. Make sure your phone and computer are on the same Wi-Fi network

### 4. Test the Connection

1. Start the backend server (step 2)
2. Open the React Native app
3. Navigate to "Upload Image" screen
4. The app should automatically detect the backend server

## Troubleshooting

### "Cannot connect to backend server"

**Solutions:**
- Make sure the Python server is running (`python backend_inference_server.py`)
- Check if port 5000 is available (not used by another application)
- For physical devices, ensure both devices are on the same Wi-Fi network
- Check firewall settings - allow port 5000
- Verify the IP address in `AIModelService.ts` matches your computer's IP

### "Model download failed"

**Solutions:**
- Check your internet connection
- Verify the Hugging Face API key is correct in `backend_inference_server.py`
- The model URL should be: `https://huggingface.co/sneh04/oral-cancer-detection/resolve/main/oral_cancer_model.tflite`
- Try deleting `oral_cancer_model.tflite` and re-downloading

### "Backend server error" or "Model not loaded"

**Solutions:**
- Check Python server logs for detailed error messages
- Ensure TensorFlow is installed: `pip install tensorflow`
- Verify the model file exists: `ls oral_cancer_model.tflite`
- Check Python version: `python --version` (should be 3.7+)

### "Module not found" errors

**Solutions:**
- Install missing packages: `pip install flask flask-cors tensorflow pillow numpy requests`
- Use a virtual environment:
  ```bash
  python -m venv venv
  source venv/bin/activate  # On Windows: venv\Scripts\activate
  pip install -r requirements.txt  # If you have one
  ```

## API Endpoints

### Health Check
```
GET http://localhost:5000/health
```

Response:
```json
{
  "status": "healthy",
  "model_loaded": true
}
```

### Prediction
```
POST http://localhost:5000/predict
Content-Type: application/json

{
  "image": "data:image/jpeg;base64,..."
}
```

Response:
```json
{
  "stage": "normal|suspicious|malignant",
  "confidence": 85.5,
  "probability": {
    "normal": 0.85,
    "suspicious": 0.10,
    "malignant": 0.05
  }
}
```

## Model Configuration

The model configuration is stored in:
- **Backend**: `backend_inference_server.py` (MODEL_URL, HF_API_KEY)
- **Frontend**: `src/services/AIModelService.ts` (BACKEND_API_URL)

## Security Note

⚠️ **Important**: The Hugging Face API key is currently embedded in the code. For production:
- Use environment variables
- Store keys securely
- Never commit API keys to public repositories
- Consider using a secrets management service

## Next Steps

1. ✅ Model is configured and ready
2. ✅ Backend server can download and load the model
3. ✅ React Native app can connect to the backend
4. 🚀 Start analyzing images!

For more information, see `BACKEND_SETUP.md` and `COMPLETE_ARCHITECTURE.md`.

