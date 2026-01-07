"""
Backend Inference Server for Oral Cancer Detection Model
This server runs the .tflite model and provides an API endpoint for inference.
Run this server separately: python backend_inference_server.py
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import tensorflow as tf
from PIL import Image
import io
import base64
import requests
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for React Native app

# Model configuration
MODEL_URL = "https://huggingface.co/sneh04/oral-cancer-detection/resolve/main/oral_cancer_model.tflite"
MODEL_PATH = "oral_cancer_model.tflite"
# Hugging Face API Key - MUST be set as environment variable
# Get your API key from: https://huggingface.co/settings/tokens
HF_API_KEY = os.getenv("HF_API_KEY")
if not HF_API_KEY:
    print("⚠️  WARNING: HF_API_KEY environment variable is not set!")
    print("   Please set it before running the server:")
    print("   Windows: set HF_API_KEY=your_key_here")
    print("   Linux/Mac: export HF_API_KEY=your_key_here")
    print("   Or create a .env file with HF_API_KEY=your_key_here")
    raise ValueError("HF_API_KEY environment variable is required. Get your key from https://huggingface.co/settings/tokens")
interpreter = None

def download_model():
    """Download the .tflite model if not already present"""
    if not os.path.exists(MODEL_PATH):
        print(f"Downloading model from {MODEL_URL}...")
        headers = {
            "Authorization": f"Bearer {HF_API_KEY}"
        }
        response = requests.get(MODEL_URL, headers=headers)
        if response.status_code == 200:
            with open(MODEL_PATH, 'wb') as f:
                f.write(response.content)
            print(f"Model downloaded successfully: {MODEL_PATH}")
        else:
            raise Exception(f"Failed to download model: {response.status_code} - {response.text}")
    else:
        print(f"Model already exists: {MODEL_PATH}")

def load_model():
    """Load the TensorFlow Lite model"""
    global interpreter
    if interpreter is None:
        download_model()
        interpreter = tf.lite.Interpreter(model_path=MODEL_PATH)
        interpreter.allocate_tensors()
        print("Model loaded successfully")
    return interpreter

def preprocess_image(image_data, target_size=(224, 224)):
    """Preprocess image for model input"""
    # Decode base64 image
    if isinstance(image_data, str):
        if image_data.startswith('data:image'):
            image_data = image_data.split(',')[1]
        image_bytes = base64.b64decode(image_data)
    else:
        image_bytes = image_data
    
    # Load and preprocess image
    image = Image.open(io.BytesIO(image_bytes))
    image = image.convert('RGB')
    image = image.resize(target_size)
    
    # Convert to numpy array and normalize
    img_array = np.array(image, dtype=np.float32)
    img_array = img_array / 255.0  # Normalize to [0, 1]
    
    # Add batch dimension
    img_array = np.expand_dims(img_array, axis=0)
    
    return img_array

def predict(image_data):
    """Run inference on the image"""
    interpreter = load_model()
    
    # Get input and output tensors
    input_details = interpreter.get_input_details()
    output_details = interpreter.get_output_details()
    
    # Preprocess image
    input_data = preprocess_image(image_data)
    
    # Set input tensor
    interpreter.set_tensor(input_details[0]['index'], input_data)
    
    # Run inference
    interpreter.invoke()
    
    # Get output
    output_data = interpreter.get_tensor(output_details[0]['index'])
    
    return output_data[0]  # Remove batch dimension

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "model_loaded": interpreter is not None})

@app.route('/predict', methods=['POST'])
def predict_endpoint():
    """Main prediction endpoint"""
    try:
        data = request.json
        image_data = data.get('image')
        
        if not image_data:
            return jsonify({"error": "No image data provided"}), 400
        
        # Run prediction
        predictions = predict(image_data)
        
        # Convert predictions to probabilities
        # The model outputs logits or probabilities for 3 classes: [normal, suspicious, malignant]
        # Apply softmax if needed (if outputs are logits)
        if len(predictions) >= 3:
            # Apply softmax to convert logits to probabilities
            exp_predictions = np.exp(predictions - np.max(predictions))  # Numerical stability
            probabilities_array = exp_predictions / np.sum(exp_predictions)
            
            probabilities = {
                'normal': float(probabilities_array[0]),
                'suspicious': float(probabilities_array[1]),
                'malignant': float(probabilities_array[2])
            }
        else:
            # Fallback if model output format is different
            probabilities = {
                'normal': float(predictions[0]) if len(predictions) > 0 else 0.33,
                'suspicious': float(predictions[1]) if len(predictions) > 1 else 0.33,
                'malignant': float(predictions[2]) if len(predictions) > 2 else 0.34
            }
            
            # Normalize if not already normalized
            total = sum(probabilities.values())
            if total > 0:
                probabilities = {k: v/total for k, v in probabilities.items()}
            else:
                probabilities = {'normal': 0.33, 'suspicious': 0.33, 'malignant': 0.34}
        
        # Determine stage based on highest probability
        stage = max(probabilities, key=probabilities.get)
        confidence = probabilities[stage] * 100
        
        return jsonify({
            'stage': stage,
            'confidence': round(confidence, 2),
            'probability': {
                'normal': round(probabilities['normal'], 4),
                'suspicious': round(probabilities['suspicious'], 4),
                'malignant': round(probabilities['malignant'], 4)
            }
        })
        
    except Exception as e:
        print(f"Error during prediction: {str(e)}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("Starting Oral Cancer Detection Inference Server...")
    print(f"Model URL: {MODEL_URL}")
    print(f"HF API Key: {'Configured' if HF_API_KEY else 'Not set'}")
    print("Loading model...")
    load_model()
    port = int(os.getenv('PORT', 5000))
    print(f"Server ready! Listening on port {port}")
    app.run(host='0.0.0.0', port=port, debug=False)

