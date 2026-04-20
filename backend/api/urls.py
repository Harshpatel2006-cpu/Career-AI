from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import (
    RegisterView, ResumeUploadView, JobRoleListView, AnalysisView, 
    SandboxView, SandboxValidationView, PortfolioGeneratorView, 
    VoiceReflectorView, ProfileUpdateView, ResumeListCreateView, ResumeDetailView,
    BlueprintGeneratorView, OutreachOptimizerView, TechDeltaPulseView
)

urlpatterns = [
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/profile/', ProfileUpdateView.as_view(), name='profile_update'),
    path('resume/upload/', ResumeUploadView.as_view(), name='resume_upload'),
    path('job-roles/', JobRoleListView.as_view(), name='job_roles'),
    path('analyze/', AnalysisView.as_view(), name='analyze'),
    path('sandbox/', SandboxView.as_view(), name='sandbox'),
    path('sandbox/validate/', SandboxValidationView.as_view(), name='sandbox_validate'),
    path('generate-portfolio/', PortfolioGeneratorView.as_view(), name='generate_portfolio'),
    path('resumes/', ResumeListCreateView.as_view(), name='resume_list_create'),
    path('resumes/<int:pk>/', ResumeDetailView.as_view(), name='resume_detail'),
    path('reflect-voice/', VoiceReflectorView.as_view(), name='reflect_voice'),
    path('generate-blueprint/', BlueprintGeneratorView.as_view(), name='generate_blueprint'),
    path('optimize-outreach/', OutreachOptimizerView.as_view(), name='optimize_outreach'),
    path('market-pulse/', TechDeltaPulseView.as_view(), name='market_pulse'),
]
