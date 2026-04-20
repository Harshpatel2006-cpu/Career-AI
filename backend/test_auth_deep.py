import os
import django
import requests
import json

# First check for syntax/import errors in the app
try:
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'career_guidance_system.settings')
    django.setup()
    from api.serializers import UserSerializer
    from api.views import RegisterView
    print("Backend logic imports successfully.")
except Exception as e:
    print(f"Backend import error: {e}")
    import traceback
    traceback.print_exc()

# Test Login endpoint (assuming server is NOT running, this will fail, 
# but if I can run it via internal django test client it's better)
from django.test import Client
client = Client()

print("\nTesting Login...")
response = client.post('/api/auth/login/', 
                       data=json.dumps({'username': 'Harsh', 'password': 'Harsh@123'}),
                       content_type='application/json')
print(f"Login Status Code: {response.status_code}")
print(f"Login Response Content: {response.content}")

print("\nTesting Registration with a NEW user...")
import random
new_user = f"testuser_{random.randint(1000, 9999)}"
response = client.post('/api/auth/register/', 
                       data=json.dumps({'username': new_user, 'email': f'{new_user}@example.com', 'password': 'password123'}),
                       content_type='application/json')
print(f"Register Status Code: {response.status_code}")
print(f"Register Response Content: {response.content}")
