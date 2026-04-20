from django.db import models
from django.contrib.auth.models import User

class Resume(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    title = models.CharField(max_length=255, default="Untitled Resume")
    file = models.FileField(upload_to='resumes/', null=True, blank=True)
    extracted_text = models.TextField(blank=True, null=True)
    personal_info = models.JSONField(default=dict)
    summary = models.TextField(blank=True, null=True)
    skills = models.JSONField(default=list) # List of skills extracted
    education = models.JSONField(default=list)
    experience = models.JSONField(default=list)
    projects = models.JSONField(default=list)
    certifications = models.JSONField(default=list)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} ({self.user.username})"

class JobRole(models.Model):
    title = models.CharField(max_length=255)
    required_skills = models.JSONField(default=list)
    avg_salary = models.CharField(max_length=100, blank=True, null=True)
    demand_score = models.IntegerField(default=0) # 1-100

    def __str__(self):
        return self.title

class AnalysisResult(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    job_role = models.ForeignKey(JobRole, on_delete=models.CASCADE)
    resume = models.ForeignKey(Resume, on_delete=models.CASCADE)
    match_percentage = models.FloatField()
    missing_skills = models.JSONField(default=list)
    roadmap = models.JSONField(default=dict) # Structured roadmap data
    analysis_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Analysis for {self.user.username} - {self.job_role.title}"
