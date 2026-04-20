import os
import sys
import django

# Add backend directory to sys.path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if os.path.basename(BASE_DIR) != 'backend':
    backend_path = os.path.join(BASE_DIR, 'backend')
    sys.path.append(backend_path)
else:
    sys.path.insert(0, BASE_DIR)

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'career_guidance_system.settings')

try:
    django.setup()
    from django.conf import settings
    print(f"RUNTIME ALLOWED_HOSTS: {settings.ALLOWED_HOSTS}")
    print(f"RUNTIME DEBUG: {settings.DEBUG}")
except Exception as e:
    print(f"Error: {e}")
