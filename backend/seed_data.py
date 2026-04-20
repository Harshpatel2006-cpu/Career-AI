from api.models import JobRole

roles = [
    {
        "title": "Backend Developer",
        "required_skills": ["Python", "Django", "SQL", "REST API", "Docker", "Git"],
        "avg_salary": "$80k - $120k",
        "demand_score": 85
    },
    {
        "title": "Frontend Developer",
        "required_skills": ["JavaScript", "React", "HTML", "CSS", "Tailwind", "Git"],
        "avg_salary": "$75k - $115k",
        "demand_score": 90
    },
    {
        "title": "Data Analyst",
        "required_skills": ["SQL", "Python", "Pandas", "NumPy", "Data Analysis", "Tableau"],
        "avg_salary": "$70k - $100k",
        "demand_score": 80
    },
    {
        "title": "ML Engineer",
        "required_skills": ["Python", "Machine Learning", "TensorFlow", "PyTorch", "NumPy", "Pandas"],
        "avg_salary": "$100k - $150k",
        "demand_score": 95
    }
]

for role in roles:
    JobRole.objects.get_or_create(title=role['title'], defaults=role)

print("Job roles seeded successfully!")
