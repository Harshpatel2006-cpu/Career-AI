import sys
import os

# Add the backend directory to sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "career_guidance_system.settings")
import django
django.setup()

from api.utils import extract_text_from_pdf, parse_resume_data

# Use one of the uploaded resumes
resume_path = r"c:\Users\lenovo\Desktop\Bhavya\Projects\Project 3\Career AI\backend\media\resumes\Harsh_Patels_Resume.pdf"

if not os.path.exists(resume_path):
    print(f"ERROR: Resume not found at {resume_path}")
    sys.exit(1)

print(f"Testing with: {resume_path}")
text = extract_text_from_pdf(resume_path)
print(f"Extracted text length: {len(text)}")
if len(text) > 0:
    print(f"First 500 chars of extracted text:\n{text[:500]}\n")
    result = parse_resume_data(text)
    print(f"Extracted Skills: {result['skills']}")
else:
    print("FAILURE: No text extracted from PDF.")
