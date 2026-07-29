"""
Social Media Dashboard Python Backend Verification & API Service Helper
"""
import os
import requests

# Auto-load .env file if present
if os.path.exists('.env'):
    with open('.env') as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith('#') and '=' in line:
                key, val = line.split('=', 1)
                os.environ.setdefault(key.strip(), val.strip().strip('"\''))

def fetch_facebook_business_discovery(access_token: str, instagram_account_id: str, target_username: str) -> dict:
    """Fetch Instagram Business Discovery stats for target user via Facebook Graph API."""
    url = f"https://graph.facebook.com/v25.0/{instagram_account_id}?fields=business_discovery.username({target_username}){{followers_count,media_count}}"
    headers = {
        'Authorization': f'Bearer {access_token}',
        'Content-Type': 'application/json'
    }
    response = requests.get(url, headers=headers, timeout=15)
    if response.status_code == 200:
        return response.json()
    else:
        raise Exception(f"API Error {response.status_code}: {response.text}")

if __name__ == '__main__':
    access_token = os.getenv('FB_TOKEN')
    ig_account_id = os.getenv('IG_ACCOUNT_ID', '17841407924622102')

    if access_token:
        try:
            print("Querying Facebook / Instagram Business Discovery...")
            res = fetch_facebook_business_discovery(access_token, ig_account_id, 'gre_flas')
            print("Response:", res)
        except Exception as e:
            print("Failed:", e)
    else:
        print("FB_TOKEN environment variable not set. Set FB_TOKEN to query live Graph API.")