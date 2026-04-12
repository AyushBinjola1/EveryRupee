import os
import google.generativeai as genai
from dotenv import load_dotenv

# Load your .env file
load_dotenv()

# Configure the API with your key
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

print("Here are the models your specific API key can use for Chat:")
print("-" * 50)

# Ask Google for your allowed models
for m in genai.list_models():
    if 'generateContent' in m.supported_generation_methods:
        print(m.name)