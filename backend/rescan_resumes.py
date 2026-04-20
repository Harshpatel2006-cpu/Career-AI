import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "career_guidance_system.settings")
django.setup()

from api.models import Resume
from api.utils import parse_resume_data

def rescan_all():
    resumes = Resume.objects.all()
    print(f"Rescanning {resumes.count()} resumes...")
    
    for r in resumes:
        if not r.extracted_text:
            print(f"Skipping resume {r.id} (no text)")
            continue
            
        old_skills = r.skills
        parsed = parse_resume_data(r.extracted_text)
        r.skills = parsed['skills']
        r.education = parsed['education']
        r.save()
        
        print(f"Resume {r.id} ({r.user.username}): {len(old_skills)} -> {len(r.skills)} skills.")

if __name__ == "__main__":
    rescan_all()
