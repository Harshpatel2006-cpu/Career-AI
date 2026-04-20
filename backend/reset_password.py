import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'career_guidance_system.settings')
django.setup()

from django.contrib.auth.models import User

try:
    user = User.objects.get(username='Harsh')
    user.set_password('Harsh123')
    user.save()
    print("Successfully reset password for user 'Harsh' to 'Harsh123'")
    
    admin_user = User.objects.get(username='admin')
    admin_user.set_password('Admin123')
    admin_user.save()
    print("Successfully reset password for user 'admin' to 'Admin123'")
except User.DoesNotExist:
    print("User 'Harsh' or 'admin' not found.")
except Exception as e:
    print(f"Error: {e}")
