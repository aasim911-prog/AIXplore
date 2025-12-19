import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv(override=True) 
api_key = os.getenv("GEMINI_API_KEY")

with open("debug_output.txt", "w") as f:
    f.write(f"Key: {api_key[:5]}...\n")
    genai.configure(api_key=api_key)
    try:
        model = genai.GenerativeModel('gemini-flash-latest')
        response = model.generate_content("Hello")
        f.write(f"Success: {response.text}\n")
    except Exception as e:
        f.write(f"Error with flash-latest: {e}\n")
