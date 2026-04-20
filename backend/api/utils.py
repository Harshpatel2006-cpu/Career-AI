try:
    import spacy
except Exception:
    spacy = None
from PyPDF2 import PdfReader
from docx import Document
import re

# Load NLP model
try:
    nlp = spacy.load("en_core_web_sm")
except:
    # Fallback if not downloaded (though we did download it)
    nlp = None

def extract_text_from_pdf(pdf_path):
    text = ""
    try:
        reader = PdfReader(pdf_path)
        for page in reader.pages:
            text += page.extract_text()
    except Exception as e:
        print(f"Error extracting PDF: {e}")
    return text

def extract_text_from_docx(docx_path):
    text = ""
    try:
        doc = Document(docx_path)
        for para in doc.paragraphs:
            text += para.text + "\n"
    except Exception as e:
        print(f"Error extracting DOCX: {e}")
    return text

# Basic skill extraction logic (can be expanded with a large dictionary or sophisticated NER)
COMMON_SKILLS = [
    "Python", "Java", "JavaScript", "React", "Node.js", "Django", "Flask", "SQL", "PostgreSQL",
    "MongoDB", "AWS", "Docker", "Kubernetes", "Machine Learning", "Data Analysis", "HTML", "CSS",
    "Tailwind", "Git", "C++", "C#", "TypeScript", "Redux", "Express", "GraphQL", "REST API",
    "TensorFlow", "PyTorch", "Pandas", "NumPy", "C", "PHP", "Laravel", "Spring Boot", "Ruby",
    "Rails", "Angular", "Vue", "AWS", "Azure", "GCP", "Google Cloud", "Heroku", "Firebase",
    "MySQL", "NoSQL", "DevOps", "CI/CD", "Jenkins", "Ansible", "Terraform", "Linux", "Bash",
    "R", "Scala", "Kotlin", "Swift", "Flutter", "Dart", "Artificial Intelligence", "Deep Learning",
    "NLP", "Scikit-Learn", "Matplotlib", "Seaborn", "Power BI", "Tableau", "Excel", "Project Management",
    "Agile", "Scrum", "API", "Web Services", "Frontend", "Backend", "Full Stack", "Data Scientist",
    "Developer", "Engineer", "Software Engineer", "NodeJS", "Javascript", "Typescript", "ReactJS",
    "NextJS", "VueJS", "Postgres", "Mongo", "Machine Learning", "Deep Learning", "Artificial Intelligence",
    "GenAI", "Generative AI", "LLM", "Prompt Engineering"
]

def parse_resume_data(text):
    print(f"DEBUG: Parsing resume text (length: {len(text)})")
    if len(text) > 0:
        cleaned_preview = text[:200].strip().replace('\n', ' ')
        print(f"DEBUG: First 200 chars: {cleaned_preview}")
    
    # Simple keyword based skill extraction (does not need nlp)
    found_skills = set()
    
    # Sort skills by length descending to match longer ones first (like C++ before C)
    sorted_skills = sorted(COMMON_SKILLS, key=len, reverse=True)
    
    for skill in sorted_skills:
        # Use regex that looks for non-alphanumeric boundaries
        pattern = rf"(?<![a-zA-Z0-9]){re.escape(skill)}(?![a-zA-Z0-9])"
        if re.search(pattern, text, re.IGNORECASE):
            found_skills.add(skill)
    
    print(f"DEBUG: Found skills: {list(found_skills)}")
    
    education = []
    experience = []

    if not nlp:
        # Fallback for education/experience without spacy
        edu_keywords = ["Bachelor", "Master", "PhD", "B.Tech", "M.Tech", "Degree", "University", "College"]
        # Basic line-by-line check for education
        for line in text.split('\n'):
            if any(keyword.lower() in line.lower() for keyword in edu_keywords):
                education.append(line.strip())
        
        return {
            "skills": list(set(found_skills)),
            "education": education[:3],
            "experience": []
        }
    
    doc = nlp(text)
    
    # Education extraction (looking for degree keywords using sentences)
    edu_keywords = ["Bachelor", "Master", "PhD", "B.Tech", "M.Tech", "Degree", "University", "College"]
    for sent in doc.sents:
        if any(keyword in sent.text for keyword in edu_keywords):
            education.append(sent.text.strip())
            
    return {
        "skills": list(set(found_skills)),
        "education": education[:3],
        "experience": []
    }
