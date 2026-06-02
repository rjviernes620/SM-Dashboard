import requests
import os

# Required environment variables for Instagram token exchange
short_lived_token = os.getenv('IG_TOKEN')
app_secret = os.getenv('IG_APP_SECRET')

if not short_lived_token:
    raise ValueError("IG_TOKEN environment variable not set")
if not app_secret:
    raise ValueError("IG_APP_SECRET environment variable not set")


def exchange_instagram_token(short_token, app_secret):
    """Exchange a short-lived Instagram token for a long-lived one."""
    # Instagram Graph API long-lived token endpoint
    exchange_url = "https://graph.instagram.com/access_token"
    params = {
        'grant_type': 'ig_exchange_token',
        'client_secret': app_secret,
        'access_token': short_token,
    }

    resp = requests.get(exchange_url, params=params, timeout=15)
    resp.raise_for_status()
    return resp.json()


if __name__ == '__main__':
    try:
        result = exchange_instagram_token(short_lived_token, app_secret)
        print('Long-lived Instagram token response:')
        print(result)

        if 'access_token' in result:
            print('\nLong-lived access token:')
            print(result['access_token'])
        if 'expires_in' in result:
            print(f"Expires in: {result['expires_in']} seconds")

    except requests.exceptions.HTTPError as e:
        print('HTTP error while exchanging token:')
        print(e)
        print(e.response.text if e.response is not None else '')
    except Exception as e:
        print('Error while exchanging token:')
        print(str(e))