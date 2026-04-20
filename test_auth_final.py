import os
import sys
import django
import json

# Add backend directory to sys.path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if os.path.basename(BASE_DIR) != 'backend':
    # If run from root, add backend to path
    backend_path = os.path.join(BASE_DIR, 'backend')
    if os.path.exists(backend_path):
        sys.path.append(backend_path)
    else:
        print(f"Error: Could not find 'backend' directory at {backend_path}")
else:
    # If run from backend, add current dir to path
    sys.path.append(BASE_DIR)

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'career_guidance_system.settings')

try:
    django.setup()
    from api.serializers import UserSerializer
    from api.views import RegisterView
    print("Backend logic imports successfully.")
except Exception as e:
    print(f"Backend import error: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

from django.test import Client
client = Client()

print("\nTesting Login for user 'Harsh'...")
response = client.post('/api/auth/login/', 
                       data=json.dumps({'username': 'Harsh', 'password': 'Harsh@123'}),
                       content_type='application/json')
print(f"Login Status Code: {response.status_code}")
print(f"Login Response: {response.json() if response.status_code == 200 else response.content}")

print("\nTesting Registration with a NEW user...")
import random
new_user = f"testuser_{random.randint(1000, 9999)}"
response = client.post('/api/auth/register/', 
                       data=json.dumps({'username': new_user, 'email': f'{new_user}@example.com', 'password': 'password123'}),
                       content_type='application/json')
print(f"Register Status Code: {response.status_code}")
print(f"Register Response: {response.json() if response.status_code == 201 else response.content}")

# Check for any other users
from django.contrib.auth.models import User
print(f"\nTotal users in DB: {User.objects.count()}")
for u in User.objects.all():
    print(f"- {u.username} (Email: {u.email})")
