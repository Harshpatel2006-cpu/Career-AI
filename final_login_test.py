import requests
import json

url = "http://127.0.0.1:8000/api/auth/login/"
data = {
    "username": "Harsh",
    "password": "Harsh123"
}

try:
    response = requests.post(url, json=data)
    print(f"Status Code: {response.status_code}")
    print(f"Response Body: {response.text}")
except Exception as e:
    print(f"Error: {e}")
