"""
Instagram & Facebook Graph API Token Exchange and User Insights Helper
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

def exchange_instagram_token(short_token: str, app_secret: str) -> dict:
    """Exchange a short-lived Instagram token for a long-lived access token."""
    exchange_url = "https://graph.instagram.com/access_token"
    params = {
        'grant_type': 'ig_exchange_token',
        'client_secret': app_secret,
        'access_token': short_token,
    }

    resp = requests.get(exchange_url, params=params, timeout=15)
    resp.raise_for_status()
    return resp.json()

def fetch_instagram_profile(access_token: str) -> dict:
    """Fetch Instagram user profile, followers, and media counts using Graph API."""
    url = f"https://graph.instagram.com/me?fields=id,username,name,account_type,profile_picture_url,followers_count,follows_count,media_count&access_token={access_token}"
    resp = requests.get(url, timeout=15)
    resp.raise_for_status()
    return resp.json()

if __name__ == '__main__':
    short_lived_token = os.getenv('IG_TOKEN')
    app_secret = os.getenv('IG_APP_SECRET')

    if short_lived_token and app_secret:
        try:
            print("Exchanging Instagram token...")
            result = exchange_instagram_token(short_lived_token, app_secret)
            print("Long-lived token response:", result)
        except Exception as e:
            print(f"Error during Instagram token exchange: {e}")
    else:
        print("Note: Set IG_TOKEN and IG_APP_SECRET environment variables to test live Instagram exchange.")