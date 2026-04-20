import os
import sys
import django
import json

# Add backend directory to sys.path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if os.path.basename(BASE_DIR) != 'backend':
    backend_path = os.path.join(BASE_DIR, 'backend')
    sys.path.append(backend_path)
else:
    sys.path.insert(0, BASE_DIR)

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'career_guidance_system.settings')

results = {}

try:
    django.setup()
    from api.serializers import UserSerializer
    from api.views import RegisterView
    results['imports'] = "success"
except Exception as e:
    results['imports'] = f"error: {e}"
    with open('test_results.json', 'w') as f:
        json.dump(results, f)
    sys.exit(1)

from django.test import Client
client = Client()

# Test Login
login_res = client.post('/api/auth/login/', 
                       data=json.dumps({'username': 'Harsh', 'password': 'Harsh@123'}),
                       content_type='application/json')
results['login'] = {
    'status_code': login_res.status_code,
    'content': str(login_res.content)
}

# Test Register
import random
new_user = f"testuser_{random.randint(1000, 9999)}"
reg_res = client.post('/api/auth/register/', 
                       data=json.dumps({'username': new_user, 'email': f'{new_user}@example.com', 'password': 'password123'}),
                       content_type='application/json')
results['register'] = {
    'status_code': reg_res.status_code,
    'content': str(reg_res.content)
}

# Users in DB
from django.contrib.auth.models import User
results['users'] = [u.username for u in User.objects.all()]

with open('test_results.json', 'w') as f:
    json.dump(results, f, indent=4)
