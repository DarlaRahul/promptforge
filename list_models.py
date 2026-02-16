import urllib.request
import json
import sys

url = "https://openrouter.ai/api/v1/models"

try:
    print("Fetching models from OpenRouter...")
    req = urllib.request.Request(url)
    with urllib.request.urlopen(req) as response:
        data = json.loads(response.read().decode('utf-8'))
        
        models = data.get('data', [])
        print(f"Found {len(models)} models.")
        
        print("\n--- Gemini / Image Models ---")
        filtered_models = [m for m in models if 'gemini' in m.get('id', '').lower() or 'image' in m.get('id', '').lower()]
        
        for m in filtered_models:
            print(f"ID: {m['id']}")
            print(f"Name: {m.get('name')}")
            print(f"Context: {m.get('context_length')}")
            # print(f"Architecture: {m.get('architecture')}")
            print("-" * 20)

except Exception as e:
    print(f"Error fetching models: {e}")
    sys.exit(1)
