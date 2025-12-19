import google.generativeai as genai
import os
from dotenv import load_dotenv

# Try loading from current directory
load_dotenv(override=True) 

api_key = os.getenv("GEMINI_API_KEY")
print(f"Loaded API Key: {api_key[:5]}...{api_key[-5:] if api_key else 'None'}")

if not api_key:
    # Hardcode for testing if env fails
    api_key = "AIzaSyDVI1OG2JIO6G28jSaNzQK-clnGAxbAIe4"

genai.configure(api_key=api_key)

print("Listing available models...")
try:
    for m in genai.list_models():
        if 'generateContent' in m.supported_generation_methods:
            print(m.name)
except Exception as e:
    print(f"Error listing models: {e}")

print("\nTesting 'gemini-1.5-flash'...")
try:
    model = genai.GenerativeModel('gemini-1.5-flash')
    response = model.generate_content("Hi")
    print(f"Success! Response: {response.text}")
except Exception as e:
    print(f"Failed with gemini-1.5-flash: {e}")
