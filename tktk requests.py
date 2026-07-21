"""
TikTok Display API User Info & Stats Helper
"""
import os
import requests

def fetch_tiktok_user_info(access_token: str) -> dict:
    """Fetch user info and stats from TikTok Display API."""
    url = "https://open.tiktokapis.com/v2/user/info/?fields=open_id,union_id,avatar_url,display_name,follower_count,likes_count,video_count"
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }
    resp = requests.get(url, headers=headers, timeout=15)
    resp.raise_for_status()
    return resp.json()

if __name__ == '__main__':
    tiktok_token = os.getenv('TIKTOK_ACCESS_TOKEN')

    if tiktok_token:
        try:
            print("Fetching TikTok user stats...")
            data = fetch_tiktok_user_info(tiktok_token)
            print("TikTok user info:", data)
        except Exception as e:
            print(f"Error fetching TikTok stats: {e}")
    else:
        print("Note: Set TIKTOK_ACCESS_TOKEN environment variable to test live TikTok requests.")
