import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "career_guidance_system.settings")
django.setup()

from api.models import AnalysisResult

def reanalyze_all():
    results = AnalysisResult.objects.all()
    print(f"Re-analyzing {results.count()} results...")
    
    for a in results:
        user_skills = set(a.resume.skills)
        required_skills = set(a.job_role.required_skills)
        
        matched_skills = user_skills.intersection(required_skills)
        missing_skills = list(required_skills - user_skills)
        
        match_percentage = (len(matched_skills) / len(required_skills) * 100) if required_skills else 0
        
        a.match_percentage = round(match_percentage, 2)
        a.missing_skills = missing_skills
        # Note: Roadmap is a placeholder currently, but we update the missing skills in it
        if isinstance(a.roadmap, dict):
            a.roadmap["missing_skills"] = missing_skills
        a.save()
        
        print(f"Analysis {a.id} ({a.user.username} - {a.job_role.title}): {a.match_percentage}% match.")

if __name__ == "__main__":
    reanalyze_all()
