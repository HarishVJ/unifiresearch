import requests
import json

url = "https://dgs-uat.npr.mykronos.com/api/authentication/access_token"

params = {
    "username": "HARIK",
    "password": "Enter$321",
    "client_id": "deltaairlinesinc_nonprd_01_cust01",
    "client_secret": "bb2kc3AV9NTfDDAJ",
    "grant_type": "password",
    "auth_chain": "OAuthLdapService"
}

headers = {
    "accept": "application/json",
    "content-type": "application/x-www-form-urlencoded"
}

print("Making POST request to Kronos API...")
print(f"URL: {url}")
print(f"Username: {params['username']}")
print("=" * 80)

response = requests.post(url, data=params, headers=headers)

print(f"Status Code: {response.status_code}")
print("=" * 80)
print("Response:")
print(response.text)
print("=" * 80)

# Try to parse as JSON and pretty print
try:
    json_response = response.json()
    print("\nFormatted JSON Response:")
    print(json.dumps(json_response, indent=2))
    
    # Check for access token
    if 'access_token' in json_response:
        print("\n" + "=" * 80)
        print("✅ ACCESS TOKEN FOUND:")
        print("=" * 80)
        print(json_response['access_token'])
except:
    print("\nCould not parse response as JSON")
