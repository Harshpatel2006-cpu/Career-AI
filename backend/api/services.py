import os
import re
from openai import OpenAI
from django.conf import settings
from dotenv import load_dotenv

# Load environment variables from .env file (force override)
env_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.env')
load_dotenv(dotenv_path=env_path, override=True)

# LLM Configuration
def get_env_var(name):
    val = os.getenv(name)
    if not val: return None
    val = val.strip()
    # Filter out placeholders or obvious wrong values
    if not val or "your_" in val:
        return None
    return val

# Priority: config key -> openai key -> system key
k1 = get_env_var("LLM_API_KEY")
k2 = get_env_var("OPENAI_API_KEY")
k3 = get_env_var("Meta Llama_API_KEY")

api_key = k1 or k2 or k3
base_url = get_env_var("LLM_BASE_URL")
default_model = get_env_var("LLM_MODEL") or "meta-llama/llama-3.3-70b-instruct:free"

# Debugging (Safe handling of None)
import sys
print(f"DEBUG: ENV PATH: {env_path}", flush=True)
print(f"DEBUG: Source LLM_API_KEY: {'[SET]' if k1 else '[NOT SET]'}", flush=True)
print(f"DEBUG: Source OPENAI_API_KEY: {'[SET]' if k2 else '[NOT SET]'}", flush=True)
print(f"DEBUG: Source Meta Llama_API_KEY: {'[SET]' if k3 else '[NOT SET]'}", flush=True)
print(f"DEBUG: Final API Key (prefix): {str(api_key)[:12] if api_key else 'None'}...", flush=True)
print(f"DEBUG: Base URL: {base_url}", flush=True)
print(f"DEBUG: Default Model: {default_model}", flush=True)

# Initialize OpenAI client
client = OpenAI(api_key=api_key, base_url=base_url) if api_key else None

def generate_github_issue(skill, role=None):
    """Generates a buggy code snippet and a description for a given skill and optional role."""
    
    # Static fallback challenges
    fallbacks = {
        "React": {
            "title": "State Update Optimization",
            "description": "The component is re-rendering too often because of an improper state update in a loop. Fix the logic to update state efficiently.",
            "buggy_code": "function Counter() {\n  const [count, setCount] = useState(0);\n  for(let i=0; i<5; i++) {\n    setCount(count + 1);\n  }\n  return <div>{count}</div>;\n}",
            "solution": "Use functional updates: setCount(prev => prev + 1)"
        },
        "Python": {
            "title": "Mutable Default Arguments",
            "description": "A function is behaving unexpectedly because it uses a mutable default argument. Fix it to use None instead.",
            "buggy_code": "def add_item(item, list_items=[]):\n    list_items.append(item)\n    return list_items\n\nprint(add_item('a')) # ['a']\nprint(add_item('b')) # ['a', 'b'] - oops!",
            "solution": "def add_item(item, list_items=None):\n    if list_items is None: list_items = []"
        },
        "JavaScript": {
            "title": "Asynchronous Loop with var",
            "description": "The loop prints the final value instead of the current index because of var's function scoping. Fix it using let.",
            "buggy_code": "for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 100);\n}",
            "solution": "Use 'let i = 0' instead of 'var i = 0'"
        },
        "CSS": {
            "title": "Centering with Flexbox",
            "description": "The items are not centering vertically. Fix the justify-content/align-items logic.",
            "buggy_code": ".container {\n  display: flex;\n  justify-content: center;\n  /* Bug: Missing vertical center */\n}",
            "solution": "align-items: center;"
        },
        "HTML": {
            "title": "Invalid Nesting",
            "description": "The <a> tag is wrapping a <div>, which is generally avoided or needs specific styling. Also, the closing tag is missing.",
            "buggy_code": "<a href='#'>\n  <div className='card'>\n    Click me\n",
            "solution": "</a></div>"
        }
    }

    if not client:
        return fallbacks.get(skill, {
            "title": f"Fix the {skill} Bug",
            "description": f"You need to fix a common issue in a {skill} snippet for a {role or 'Developer'} role.",
            "buggy_code": f"// Buggy {skill} code for {role or 'Developer'}\nfunction solveProblem() {{\n  // AI key missing. Practice your {role} logic here!\n}}",
            "solution": "Add code"
        })

    role_context = f" for a {role} position" if role else ""
    prompt = (
        f"Create a realistic 'buggy' code snippet and a GitHub issue description for a developer to fix. "
        f"Focus on the skill: {skill}{role_context}. "
        f"Return the response in valid JSON format with the following keys: "
        f"'title', 'description', 'buggy_code', 'solution'."
    )
    
    try:
        response = client.chat.completions.create(
            model=default_model,
            response_format={ "type": "json_object" },
            messages=[
                {"role": "system", "content": "You are a senior developer creating interview tasks. Always respond in valid JSON."},
                {"role": "user", "content": prompt}
            ],
            timeout=10 # Add timeout
        )
        import json
        content = json.loads(response.choices[0].message.content)
        return content
    except Exception as e:
        # On any error (quota, timeout, etc), return a fallback if available
        return fallbacks.get(skill, {"error": str(e)})

def validate_sandbox_solution(issue_context, user_solution):
    """Validates the user's solution using AI."""
    if not client:
        # Simple heuristic if AI is missing: Check if significant change was made
        is_changed = len(user_solution) > 10 and user_solution != issue_context.get('buggy_code')
        return {
            "success": is_changed,
            "message": "Correct! (Validated via sanity check due to missing AI key)" if is_changed else "Incorrect. Please try to fix the bug."
        }

    prompt = (
        f"You are a code reviewer. Evaluate if the following solution correctly fixes the reported bug.\n\n"
        f"Issue Title: {issue_context.get('title')}\n"
        f"Description: {issue_context.get('description')}\n"
        f"Original Buggy Code:\n{issue_context.get('buggy_code')}\n\n"
        f"User Solution:\n{user_solution}\n\n"
        f"Return your evaluation in JSON format with two keys:\n"
        f"'success' (boolean) and 'message' (string explaining why it is correct or what is still wrong)."
    )

    try:
        response = client.chat.completions.create(
            model=default_model,
            response_format={ "type": "json_object" },
            messages=[
                {"role": "system", "content": "You are a senior developer reviewing a bug fix. Always respond in valid JSON."},
                {"role": "user", "content": prompt}
            ],
            timeout=10
        )
        import json
        return json.loads(response.choices[0].message.content)
    except Exception as e:
        return {"success": False, "message": f"Validation failed: {str(e)}"}

def generate_portfolio_html(resume_data):
    """Generates a complete single-file portfolio HTML using resume data."""
    if not client:
        return "<html><body><h1>AI Key Missing</h1></body></html>"

    prompt_data = str(resume_data)
    name = resume_data.get('name', 'Portfolio') if isinstance(resume_data, dict) else 'Portfolio'

    prompt = (
        f"Generate an EXCEPTIONAL single-page portfolio website for: {prompt_data}. "
        f"CRITICAL REQUIREMENTS:\n"
        f"1. Return a complete, valid HTML5 document starting with <!DOCTYPE html>.\n"
        f"2. Include viewport meta tag and title '{name}'.\n"
        f"3. Include Tailwind CSS: <script src=\"https://cdn.tailwindcss.com\"></script>\n"
        f"4. Include Lucide icons: <script src=\"https://unpkg.com/lucide@latest\"></script> and initialize with lucide.createIcons() at end of body.\n"
        f"5. Include Google Fonts: https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&family=JetBrains+Mono:wght@400;700&family=Space+Grotesk:wght@300;400;500;600;700&display=swap\n\n"
        f"DESIGN SPECIFICATIONS (ULTRA-PREMIUM HACKER/MATRIX AESTHETIC):\n"
        f"1. COLORS & THEME:\n"
        f"   - BACKGROUND: Deep black '#050505' with a subtle grid pattern using 'background-size: 40px 40px; background-image: linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)'.\n"
        f"   - ACCENTS: Primary Neon Green '#00ff9d', Secondary Cyan Blue '#00b8ff', and Error Crimson '#ff3366'.\n"
        f"   - TEXT: Primary '#ffffff', Secondary '#e0e0e0', Dimmed '#a0a0a0'.\n"
        f"2. TYPOGRAPHY:\n"
        f"   - SANS: 'Inter' for body text.\n"
        f"   - MONO: 'JetBrains Mono' for all headings, code snippets, and buttons.\n"
        f"   - DISPLAY: 'Space Grotesk' for the massive hero name.\n"
        f"3. COMPONENTS & EFFECTS:\n"
        f"   - GLASSMORPHISM: Use 'backdrop-blur-xl bg-white/5 border border-white/10'.\n"
        f"   - GLITCH EFFECT: Add CSS keyframes for a subtle glitch effect on the hero name and section titles.\n"
        f"   - SCANNER LINE: A horizontal glowing green line that slowly moves top-to-bottom across the viewport (infinite animation).\n"
        f"   - CURSOR: Custom crosshair cursor effect.\n"
        f"   - NAVIGATION: Include a sticky, glassmorphism top navigation bar with anchor links to #hero, #skills, #projects, #experience, and #contact.\n"
        f"   - SMOOTH SCROLL: Ensure 'scroll-behavior: smooth' is applied to the html element.\n"
        f"4. SECTIONS:\n"
        f"   - HERO (id='hero'): Screen-filling. Name in massive Space Grotesk font with leading-edge tracking. Subtitle with a blinking underscore cursor effect '_'.\n"
        f"   - SKILLS (id='skills'): Skill badges MUST have high-contrast white text '#ffffff' and a visible border 'border border-white/20'. Apply neon glow on hover 'hover:shadow-[0_0_20px_#00ff9d44] transition-all'.\n"
        f"   - PROJECTS/EXPERIENCE (id='projects' / id='experience'): Minimalist cards with sharp borders. All text content must be clearly legible with '#ffffff' or '#e0e0e0'. On hover, the border glows neon green.\n"
        f"   - CONTACT (id='contact'): Terminal-style inputs or buttons with 'pulsating dot' status indicator next to them.\n"
        f"5. ANIMATIONS: Use Framer Motion style spring animations or Tailwind transitions for all interactions. Sections should fade and slide up on scroll.\n\n"
        f"Return ONLY the complete HTML code, no explanations or markdown formatting."
    )

    try:
        response = client.chat.completions.create(
            model=get_env_var("LLM_MODEL_PORTFOLIO") or default_model,
            messages=[
                {
                    "role": "system", 
                    "content": (
                        "You are an award-winning UI/UX designer and frontend developer. "
                        "You specialize in making modern, high-conversion portfolio sites using Tailwind CSS. "
                        "You write clean, semantic HTML5 and beautiful, well-structured Tailwind classes. "
                        "Return ONLY the complete HTML document including head and body. "
                        "Do not include any explanation, markdown formatting, or code blocks."
                    )
                },
                {"role": "user", "content": prompt}
            ]
        )
        html_code = response.choices[0].message.content
        
        # More robust extraction of HTML content
        match = re.search(r"```html\s*(.*?)\s*```", html_code, re.DOTALL)
        if match:
            return match.group(1).strip()
            
        match = re.search(r"```\s*(.*?)\s*```", html_code, re.DOTALL)
        if match:
            return match.group(1).strip()
            
        return html_code.strip()
    except Exception as e:
        return f"<html><body><h1>Error</h1><p>{str(e)}</p></body></html>"

def reflect_voice_to_pro_bullets(messy_speech):
    """Converts informal speech into professional STAR-format resume bullets."""
    if not client:
        return [messy_speech]

    prompt = f"Convert this informal description of a project/task into 3 professional STAR-format resume bullet points: '{messy_speech}'"

    try:
        response = client.chat.completions.create(
            model=default_model,
            messages=[
                {"role": "system", "content": "You are a professional resume writer."},
                {"role": "user", "content": prompt}
            ]
        )
        return response.choices[0].message.content.split('\n')
    except Exception as e:
        return [f"Error: {str(e)}"]

def get_skill_gap_details(missing_skills, role_title):
    """Generates detailed insights for each missing skill relative to a role."""
    if not client or not missing_skills:
        return []

    prompt = (
        f"For a {role_title} role, the user is missing the following skills: {', '.join(missing_skills)}. "
        "Provide a detailed analysis for EACH skill in JSON format. "
        "Each skill analysis should include: "
        "'skill', 'reason' (why it's important for this role), 'importance' (High/Medium/Low), "
        "and 'requirement_level' (how companies value it in 2024-2025). "
        "Return the response as a JSON array of objects."
    )

    try:
        response = client.chat.completions.create(
            model=default_model,
            response_format={ "type": "json_object" },
            messages=[
                {"role": "system", "content": "You are a career consultant and tech expert. Respond with valid JSON only."},
                {"role": "user", "content": prompt}
            ],
            timeout=15
        )
        import json
        content = json.loads(response.choices[0].message.content)
        # Handle cases where AI might nest it under a key
        if isinstance(content, dict):
            for key in content:
                if isinstance(content[key], list):
                    return content[key]
        return content if isinstance(content, list) else []
    except Exception as e:
        print(f"Error generating skill gap details: {e}")
        return []

def get_opportunity_forecast(role_title, missing_skills):
    """Generates predicted job and interview opportunities after mastering missing skills."""
    if not client:
        return []

    prompt = (
        f"The user is targeting a {role_title} role and currently has some missing skills: {', '.join(missing_skills or ['None'])}. "
        "Forecast 3 realistic job or interview opportunities (Full-time or Internships) that would be available to them "
        "IMMEDIATELY AFTER they master these specific missing skills. "
        "Include: 'title' (Job/Internship Title), 'company_type' (e.g., Tech Giant, Startup, Unicorn), "
        "'type' (Full-time/Internship), 'salary_range' (e.g., $80k - $120k / ₹15 LPA - ₹25 LPA), "
        "and 'stipend' (if internship, otherwise N/A). "
        "Return the response as a JSON array of objects."
    )

    try:
        response = client.chat.completions.create(
            model=default_model,
            response_format={ "type": "json_object" },
            messages=[
                {"role": "system", "content": "You are a career growth analyst. Provide realistic global and regional market data in JSON."},
                {"role": "user", "content": prompt}
            ],
            timeout=15
        )
        import json
        content = json.loads(response.choices[0].message.content)
        if isinstance(content, dict):
            for key in content:
                if isinstance(content[key], list):
                    return content[key]
        return content if isinstance(content, list) else []
    except Exception as e:
        print(f"Error generating opportunity forecast: {e}")
        return []

def generate_project_blueprint(skill, role=None):
    """Generates a detailed project blueprint for learning a specific skill."""
    if not client:
        return "AI Key missing. Practice building a project with " + skill

    role_context = f" for a {role} role" if role else ""
    prompt = (
        f"Generate a detailed Project Blueprint to help a developer master {skill}{role_context}. "
        "The response should be in Markdown and include: "
        "1. Project Title\n2. Difficulty Level\n3. Core Objective\n4. Tech Stack Recommendations\n"
        "5. Step-by-Step Implementation Guide (at least 5 steps)\n6. Bonus Challenges."
    )

    try:
        response = client.chat.completions.create(
            model=default_model,
            messages=[
                {"role": "system", "content": "You are a technical mentor. Provide detailed, actionable project blueprints in Markdown."},
                {"role": "user", "content": prompt}
            ],
            timeout=20
        )
        return response.choices[0].message.content
    except Exception as e:
        return f"Error generating blueprint: {str(e)}"

def generate_outreach_message(resume_data, target_role, message_type="LinkedIn"):
    """Generates a personalized outreach message based on resume and target role."""
    if not client:
        return "AI Key missing. Hello, I am interested in your company."

    prompt = (
        f"Generate a highly personalized {message_type} outreach message to a hiring manager. "
        f"The user is targeting a {target_role} role. "
        f"User Data Highlights: {str(resume_data)[:1000]}... "
        "The message should be professional, concise, and highlight how the user's specific skills/experience "
        "align with the target role. Mention specific achievements if found in data."
    )

    try:
        response = client.chat.completions.create(
            model=default_model,
            messages=[
                {"role": "system", "content": "You are a professional career coach specializing in high-conversion outreach."},
                {"role": "user", "content": prompt}
            ],
            timeout=15
        )
        return response.choices[0].message.content
    except Exception as e:
        return f"Error generating outreach message: {str(e)}"

def get_tech_delta_pulse(role):
    """Generates real-time trending tech insights for a specific role."""
    if not client:
        return {"trends": [], "summary": "AI Key missing."}

    prompt = (
        f"Provide 3-5 current technology trends, high-demand tools, or emerging methodologies for a {role} role in 2025. "
        "Include a brief summary of the overall market shift. "
        "Return as JSON with keys: 'trends' (array of {title, description, impact_score}) and 'summary'."
    )

    try:
        response = client.chat.completions.create(
            model=default_model,
            response_format={ "type": "json_object" },
            messages=[
                {"role": "system", "content": "You are a tech industry analyst. Provide data-driven market insights in JSON."},
                {"role": "user", "content": prompt}
            ],
            timeout=15
        )
        import json
        return json.loads(response.choices[0].message.content)
    except Exception as e:
        return {"trends": [], "summary": f"Market pulse unavailable: {str(e)}"}
