---
description: How to run the AI Career Guidance System
---

### 1. Prerequisites
Ensure you have the following installed:
- [Python 3.10+](https://www.python.org/downloads/)
- [Node.js 18+](https://nodejs.org/)

### 2. Run the Backend (Django)
Open a new terminal and run:
```powershell
# Navigate to the backend directory
cd "c:\Users\dell\Desktop\Major Project\backend"

# Activate the virtual environment
.\venv\Scripts\activate

# Start the Django server
python manage.py runserver
```
The backend will be running at `http://localhost:8000`.

### 3. Run the Frontend (React)
Open a **second** terminal and run:
```powershell
# Navigate to the frontend directory
cd "c:\Users\dell\Desktop\Major Project\frontend"

# Start the development server
npm run dev
```
The frontend will be running at `http://localhost:5173` (or the URL shown in the terminal).

### 4. Initial Setup (If needed)
If you haven't seeded the job roles yet, run this in the backend terminal:
```powershell
python manage.py shell < seed_data.py
# If using PowerShell and '<' fails, use:
Get-Content seed_data.py | python manage.py shell
```

### 5. Accessing the System
1. Go to `http://localhost:5173`.
2. Register a new account.
3. Upload a sample resume (PDF/DOCX).
4. Select a job role (e.g., Backend Developer).
5. Click "Analyze Gap" to see your personalized roadmap and skill gap.
