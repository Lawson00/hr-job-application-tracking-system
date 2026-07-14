# HR Job Application Tracking System (ATS)

An elegant, modern full-stack **HR Job Application Tracking System** designed for human resource backoffices and job applicants. This system implements a full, live core recruitment workflow modeled directly on standard BPMN business processes.

---

## 📋 BPMN Workflow & Software Stage Mapping

This semester project demonstrates a clear candidate-to-HR recruitment pipeline. Below is the mapping of each software view and state change to the BPMN business process:

```
[ START ]
    │
    ▼ (Stage 1)
Candidate views available job vacancies  ──►  Route: "/" (JobVacanciesPage)
    │
    ▼ (Stage 2)
Candidate selects a job vacancy         ──►  Route: "/jobs/[id]" (JobDetailsPage)
    │
    ▼ (Stage 3)
Candidate fills application form        ──►  Route: "/apply/[id]" (JobApplicationPage)
    │
    ▼ (Stage 4)
Candidate submits application           ──►  Form Validation & Database Insertion
    │
    ▼ (Stage 5)
Application stored as 'PENDING'         ──►  State committed in Supabase 'applications' table
    │
    ▼ (Stage 6)
HR views all submitted applications     ──►  Route: "/hr" (HrDashboardPage - KPI cards updated)
    │
    ▼ (Stage 7)
HR reviews candidate profile            ──►  Route: "/hr/applications/[id]" (ApplicationReviewPage)
    │
    ▼ (Stage 8)
Decision Gateway: Qualified?            ──►  Reject or Shortlist Confirmation Dialog
   / \
  /   \
YES    NO
  │     │
  │     ▼
  │   [Reject Application] ──► Updates status to 'REJECTED' ──► Dossier Locked ──► [ END ]
  │
  ▼
[Shortlist Candidate]      ──► Updates status to 'SHORTLISTED' ──► Dossier Locked ──► [ END ]
```

---

## ⚡ Technical Stack

* **Frontend Framework:** React 19 with Vite & TypeScript
* **Routing:** React Router Dom (utilizing secure HashRouter for reliable nested frame execution)
* **Styling:** Tailwind CSS (utility classes with a modern corporate slate motif)
* **Icons:** Lucide React
* **Database Platform:** Supabase (PostgreSQL with Row Level Security)
* **Client Connector:** `@supabase/supabase-js`

---

## 💾 Supabase Database Setup Script

Copy and execute the following SQL script directly in your **Supabase SQL Editor** to create the required tables, establish foreign key constraints, enable Row Level Security, and insert the sample job vacancies:

```sql
-- =====================================================================
-- 1. CLEANUP EXISTING SCHEMAS (Optional)
-- =====================================================================
DROP TABLE IF EXISTS applications CASCADE;
DROP TABLE IF EXISTS jobs CASCADE;

-- =====================================================================
-- 2. CREATE 'jobs' TABLE
-- =====================================================================
CREATE TABLE jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    department VARCHAR(100) NOT NULL,
    location VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    requirements TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- =====================================================================
-- 3. CREATE 'applications' TABLE WITH FOREIGN KEY RELATIONSHIP
-- =====================================================================
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    qualification VARCHAR(255) NOT NULL,
    experience INTEGER NOT NULL,
    skills TEXT NOT NULL,
    cover_letter TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'PENDING' NOT NULL CHECK (status IN ('PENDING', 'SHORTLISTED', 'REJECTED')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- =====================================================================
-- 4. SEED REPRESENTATIVE SEMESTER JOB VACANCY SAMPLES
-- =====================================================================
INSERT INTO jobs (id, title, department, location, description, requirements) VALUES
(
    'f3b392a8-12cd-4861-a477-980b190f7011',
    'Software Developer',
    'Engineering',
    'Remote',
    'We are seeking a talented Software Developer to join our growing engineering team. You will build and scale reliable, modern web applications, collaborate on architecture, and deliver high-quality user experiences. This is a brilliant opportunity to work with cutting-edge tech in a collaborative team.',
    '3+ years of professional React and TypeScript experience\nStrong understanding of Node.js and REST/GraphQL APIs\nExperience designing schemas in relational databases like PostgreSQL\nSolid communication skills and a passion for continuous learning'
),
(
    'c4b4d830-5b58-45e0-8278-f7bca74de055',
    'IT Support Officer',
    'Information Technology',
    'On-site (New York, NY)',
    'We are looking for an IT Support Officer to oversee and maintain our corporate technical infrastructure. You will handle primary hardware and software diagnostics, network maintenance, workstation configurations, and provide responsive technical assistance to all personnel.',
    'Degree or diploma in Computer Science, Systems Administration, or related\nProven experience with workstation operating systems (Windows, macOS)\nBasic networking knowledge including firewalls, DNS, DHCP, and VPNs\nExcellent user-support mindset and clear troubleshooting workflows'
),
(
    'a3a2c6d2-8b01-447a-9a99-b1d5c75ff600',
    'Administrative Assistant',
    'Operations',
    'On-site (Chicago, IL)',
    'We are seeking a highly organized Administrative Assistant to manage our day-to-day office coordination. You will serve as the heartbeat of the office, orchestrating calendars, handling logistics, welcoming visitors, drafting correspondence, and organizing files.',
    '2+ years of experience in administrative support or office management\nExceptional skills with Google Workspace and Microsoft Office\nOutstanding structural organizational skills and multitasking prowess\nProfessional, warm, and highly expressive written and verbal communication'
),
(
    'd8c973a9-e822-487b-bf88-f8601666e123',
    'Human Resource Assistant',
    'Human Resources',
    'Hybrid (Boston, MA)',
    'Join our HR division as a Human Resource Assistant to support recruiter operations and employee relation cycles. You will draft listings, filter applications, schedule interviews, execute employee onboarding programs, and log personnel records in our tracking system.',
    'Bachelor''s degree in Human Resources, Business, or related specialty\nFamiliarity with Applicant Tracking Systems (ATS) and HR software\nStrong emotional intelligence, integrity, and absolute respect for confidentiality\nHighly proactive coordinator with fantastic follow-up discipline'
);

-- =====================================================================
-- 5. ROW LEVEL SECURITY (RLS) FOR PROTOTYPE PREVIEW
-- =====================================================================
-- Enable Row Level Security
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

-- Allow anonymous select/read operations for public vacancies
CREATE POLICY "Allow public read access to jobs"
ON jobs FOR SELECT
TO anon, authenticated
USING (true);

-- Allow anonymous inserts so candidates can submit forms
CREATE POLICY "Allow public insert to applications"
ON applications FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Allow public/HR read access to review applications
CREATE POLICY "Allow read access to applications"
ON applications FOR SELECT
TO anon, authenticated
USING (true);

-- Allow public/HR updates to update statuses ('SHORTLISTED'/'REJECTED')
CREATE POLICY "Allow update access to applications"
ON applications FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);
```

---

## 🔧 Installation & Credentials Setup

Follow these exact steps to run the project locally on your machine or deploy it:

### Step 1: Install Dependencies
Open your system terminal and install the required npm packages:
```bash
npm install
```

### Step 2: Configure Environment Credentials
Create a `.env.local` file in the root directory of the project (or modify `.env.example`). Paste your own Supabase project keys:

```env
# Next.js Style Environment Variables
NEXT_PUBLIC_SUPABASE_URL="https://your-supabase-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"

# Vite Style Environment Variables (Vite requires VITE_ prefix for client-side access)
VITE_SUPABASE_URL="https://your-supabase-project.supabase.co"
VITE_SUPABASE_ANON_KEY="your-supabase-anon-key"
```

> **Note on Resiliency:** If these keys are not supplied (or contain placeholder project URLs), **the application will automatically load a local browser database fallback using browser `localStorage`**. This makes the application fully functional, editable, and interactive instantly inside the Google AI Studio live preview window even before you link it to your live Supabase database!

### Step 3: Run the Development Server
Kickstart the local dev server using:
```bash
npm run dev
```
The application will launch on port `3000` (`http://localhost:3000`).

### Step 4: Build for Production Compilation
Compile and bundle the React code to static files in the `/dist` directory for lightning-fast delivery:
```bash
npm run build
```

---

## 💡 How to Test & Demonstrate the Full Loop

To show the full BPMN cycle to your grader or team:
1. **Open the Candidate Portal (`/`):** View the list of seeded job vacancies (e.g., *Software Developer*, *IT Support Officer*).
2. **Select Job Specification:** Click **"View Job"** to open `/jobs/[id]` and review full job requirements.
3. **Initiate Application Form:** Click **"Apply for Job"** to open `/apply/[id]`.
4. **Submit Candidate Profile:** Fill out all validation fields (name, email, skills, and cover letter) and click **"Submit Candidate File"**.
5. **View Recorded Confirmation:** The application will transition to a success state displaying the BPMN phase marker: **`PENDING`**.
6. **Access HR Dashboard:** Click **"Go to HR Dashboard"** or click `/hr` directly. You will see your submitted name instantly recorded in the spreadsheets with its status set to `Pending`. Notice the "Total Applications" and "Pending Applications" numeric cards automatically increments!
7. **Audit & Review Dossier:** Click **"Review"** to inspect the full candidate record.
8. **Commit Decision Gateway:** Review the cover letter, click either **"Reject Application"** or **"Shortlist Candidate"**, confirm the action. The dossier status updates instantly, locks interactions, and recalibrates dashboard KPI counts.
