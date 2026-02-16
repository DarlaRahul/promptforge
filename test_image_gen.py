import os
import json
import urllib.request
import urllib.error
import re
import sys
import base64

api_key = os.environ.get("OPENROUTER_API_KEY") or os.environ.get("OPENAI_API_KEY")

if not api_key:
    print("Error: OPENROUTER_API_KEY (or OPENAI_API_KEY) is not set.")
    sys.exit(1)

print(f"Using API Key: {api_key[:5]}...")

prompt = "Generate an image of a cyberpunk street samurai with neon blue hair, wearing a tactical jacket, standing in a rainy alleyway"

print(f'Sending request to OpenRouter...')

url = "https://openrouter.ai/api/v1/chat/completions"
headers = {
    "Authorization": f"Bearer {api_key}",
    "Content-Type": "application/json",
    "HTTP-Referer": "https://github.com/lovable/promptforge",
    "X-Title": "PromptForge Test Script"
}
data = {
    "model": "google/gemini-2.5-flash-image",
    "modalities": ["image", "text"],
    "messages": [
        {
            "role": "user",
            "content": prompt
        }
    ]
}

try:
    req = urllib.request.Request(url, data=json.dumps(data).encode('utf-8'), headers=headers)
    with urllib.request.urlopen(req, timeout=60) as response:
        response_data = json.loads(response.read().decode('utf-8'))
        print("Response received!")

        message = response_data.get('choices', [{}])[0].get('message', {})
        content = message.get('content', '')
        images = message.get('images', [])

        print(f"Content: {content}")
        print(f"Images count: {len(images)}")

        if images:
            img_data = images[0]  # First image
            print(f"Image data type: {type(img_data)}")
            if isinstance(img_data, str):
                print(f"Image string length: {len(img_data)}")
                print(f"Image starts with: {img_data[:50]}...")
                # Save to file
                if img_data.startswith('data:'):
                    b64 = img_data.split(',', 1)[1]
                elif img_data.startswith('/9j/') or img_data.startswith('iVBOR'):
                    b64 = img_data
                else:
                    b64 = img_data
                with open('test_output.png', 'wb') as f:
                    f.write(base64.b64decode(b64))
                print("SUCCESS: Saved image to test_output.png!")
            elif isinstance(img_data, dict):
                print(f"Image dict keys: {list(img_data.keys())}")
                print(json.dumps(img_data, indent=2)[:500])
        else:
            print("No images in response.")

except urllib.error.HTTPError as e:
    error_body = e.read().decode('utf-8')
    print(f"API Error ({e.code}): {error_body}")
    sys.exit(1)
except Exception as e:
    print(f"Unexpected error: {e}")
    sys.exit(1)
