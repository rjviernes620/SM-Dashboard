import requests
import os

# Get the token from environment variable
access_token = os.getenv('FB_TOKEN')

if not access_token:
    raise ValueError("FB_TOKEN environment variable not set")

headers = {
    'Authorization': f'Bearer {access_token}',
    'Content-Type': 'application/json'
}

response = requests.get('https://graph.facebook.com/v25.0/17841407924622102?fields=business_discovery.username(gre_flas){followers_count,media_count}', headers=headers)



if response.status_code == 200:
    data = response.json()
    print(data)
else:
    print(f"Error: {response.status_code}")
    print(f"Response: {response.text}")