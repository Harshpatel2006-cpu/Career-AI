import sys
import os

# Add the backend directory to sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Mock Django settings if needed, but we just want to test utils
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "career_guidance_system.settings")
import django
django.setup()

from api.utils import parse_resume_data

sample_text = """
John Doe
Software Engineer
Experience in Python, Django, React, C++, and Node.js.
Familiar with .NET and SQL.
Education: Bachelor of Technology from ABC University.
"""

result = parse_resume_data(sample_text)
print(f"Extracted Skills: {result['skills']}")

expected = ["Python", "Django", "React", "C++", "Node.js", "SQL"]
missing = [s for s in expected if s not in result['skills']]

if not missing:
    print("SUCCESS: All expected skills extracted.")
else:
    print(f"FAILURE: Missing skills: {missing}")
