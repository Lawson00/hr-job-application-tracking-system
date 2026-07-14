import { getSupabaseClient, isSupabaseConfigured } from './supabase';
import { Job, Application, ApplicationStatus, ApplicationHistory, Message, JobStatus } from '../types';

// The requested sample jobs with updated status and expires_at
export const SAMPLE_JOBS: Job[] = [
  {
    id: "f3b392a8-12cd-4861-a477-980b190f7011",
    title: "Software Developer",
    department: "Engineering",
    location: "Remote",
    description: "We are seeking a talented Software Developer to join our growing engineering team. You will build and scale reliable, modern web applications, collaborate on architecture, and deliver high-quality user experiences. This is a brilliant opportunity to work with cutting-edge tech in a collaborative team.",
    requirements: "3+ years of professional React and TypeScript experience\nStrong understanding of Node.js and REST/GraphQL APIs\nExperience designing schemas in relational databases like PostgreSQL\nSolid communication skills and a passion for continuous learning",
    status: "ACTIVE",
    expires_at: "2026-12-31T23:59:59.000Z"
  },
  {
    id: "c4b4d830-5b58-45e0-8278-f7bca74de055",
    title: "IT Support Officer",
    department: "Information Technology",
    location: "On-site (New York, NY)",
    description: "We are looking for an IT Support Officer to oversee and maintain our corporate technical infrastructure. You will handle primary hardware and software diagnostics, network maintenance, workstation configurations, and provide responsive technical assistance to all personnel.",
    requirements: "Degree or diploma in Computer Science, Systems Administration, or related\nProven experience with workstation operating systems (Windows, macOS)\nBasic networking knowledge including firewalls, DNS, DHCP, and VPNs\nExcellent user-support mindset and clear troubleshooting workflows",
    status: "ACTIVE",
    expires_at: "2026-12-31T23:59:59.000Z"
  },
  {
    id: "a3a2c6d2-8b01-447a-9a99-b1d5c75ff600",
    title: "Administrative Assistant",
    department: "Operations",
    location: "On-site (Chicago, IL)",
    description: "We are seeking a highly organized Administrative Assistant to manage our day-to-day office coordination. You will serve as the heartbeat of the office, orchestrating calendars, handling logistics, welcoming visitors, drafting correspondence, and organizing files.",
    requirements: "2+ years of experience in administrative support or office management\nExceptional skills with Google Workspace and Microsoft Office\nOutstanding structural organizational skills and multitasking prowess\nProfessional, warm, and highly expressive written and verbal communication",
    status: "ACTIVE",
    expires_at: "2026-12-31T23:59:59.000Z"
  },
  {
    id: "d8c973a9-e822-487b-bf88-f8601666e123",
    title: "Human Resource Assistant",
    department: "Human Resources",
    location: "Hybrid (Boston, MA)",
    description: "Join our HR division as a Human Resource Assistant to support recruiter operations and employee relation cycles. You will draft listings, filter applications, schedule interviews, execute employee onboarding programs, and log personnel records in our tracking system.",
    requirements: "Bachelor's degree in Human Resources, Business, or related specialty\nFamiliarity with Applicant Tracking Systems (ATS) and HR software\nStrong emotional intelligence, integrity, and absolute respect for confidentiality\nHighly proactive coordinator with fantastic follow-up discipline",
    status: "ACTIVE",
    expires_at: "2026-12-31T23:59:59.000Z"
  }
];

// Helper to manage LocalStorage fallback DB
const LOCAL_STORAGE_JOBS_KEY = 'hr_app_jobs';
const LOCAL_STORAGE_APPS_KEY = 'hr_app_applications';
const LOCAL_STORAGE_HISTORY_KEY = 'hr_app_history';
const LOCAL_STORAGE_MESSAGES_KEY = 'hr_app_messages';

function getLocalJobs(): Job[] {
  const data = localStorage.getItem(LOCAL_STORAGE_JOBS_KEY);
  if (!data) {
    localStorage.setItem(LOCAL_STORAGE_JOBS_KEY, JSON.stringify(SAMPLE_JOBS));
    return SAMPLE_JOBS;
  }
  return JSON.parse(data);
}

function getLocalApps(): Application[] {
  const data = localStorage.getItem(LOCAL_STORAGE_APPS_KEY);
  return data ? JSON.parse(data) : [];
}

function saveLocalApps(apps: Application[]) {
  localStorage.setItem(LOCAL_STORAGE_APPS_KEY, JSON.stringify(apps));
}

function getLocalHistory(): ApplicationHistory[] {
  const data = localStorage.getItem(LOCAL_STORAGE_HISTORY_KEY);
  return data ? JSON.parse(data) : [];
}

function saveLocalHistory(history: ApplicationHistory[]) {
  localStorage.setItem(LOCAL_STORAGE_HISTORY_KEY, JSON.stringify(history));
}

function getLocalMessages(): Message[] {
  const data = localStorage.getItem(LOCAL_STORAGE_MESSAGES_KEY);
  return data ? JSON.parse(data) : [];
}

function saveLocalMessages(msgs: Message[]) {
  localStorage.setItem(LOCAL_STORAGE_MESSAGES_KEY, JSON.stringify(msgs));
}

// Automatically seed Supabase with sample jobs if empty
async function seedSupabaseIfNeeded(client: any) {
  try {
    const { data, error } = await client.from('jobs').select('id').limit(1);
    if (error) {
      console.warn('Error reading jobs table during seeding verification:', error);
      return;
    }
    if (!data || data.length === 0) {
      console.log('Supabase jobs table is empty. Seeding with sample job vacancies...');
      const { error: seedError } = await client.from('jobs').insert(SAMPLE_JOBS);
      if (seedError) {
        console.error('Failed to seed Supabase jobs table:', seedError);
      } else {
        console.log('Seeded Supabase jobs successfully!');
      }
    }
  } catch (err) {
    console.error('Seeding verified error catch:', err);
  }
}

// CORE DB SERVICES
export const dbService = {
  // 1. Fetch available jobs with active/expiry filtering support
  async getJobs(activeOnly = false): Promise<Job[]> {
    const client = getSupabaseClient();
    if (client) {
      await seedSupabaseIfNeeded(client);
      const { data, error } = await client
        .from('jobs')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (error) {
        console.error('Supabase getJobs failed, falling back to mock:', error);
        return this.filterJobs(getLocalJobs(), activeOnly);
      }
      
      const jobs = data && data.length > 0 ? data : getLocalJobs();
      return this.filterJobs(jobs, activeOnly);
    }
    return this.filterJobs(getLocalJobs(), activeOnly);
  },

  // Helper to filter active and unexpired jobs
  filterJobs(jobs: Job[], activeOnly: boolean): Job[] {
    if (!activeOnly) return jobs;
    const now = Date.now();
    return jobs.filter(j => {
      const isStatusActive = (j.status || 'ACTIVE') === 'ACTIVE';
      const isNotExpired = !j.expires_at || new Date(j.expires_at).getTime() > now;
      return isStatusActive && isNotExpired;
    });
  },

  // 2. Fetch job details by ID
  async getJobById(id: string): Promise<Job | null> {
    const client = getSupabaseClient();
    if (client) {
      const { data, error } = await client
        .from('jobs')
        .select('*')
        .eq('id', id)
        .single();
        
      if (error) {
        console.error(`Supabase getJobById (${id}) failed, falling back to mock:`, error);
        const local = getLocalJobs();
        return local.find(j => j.id === id) || null;
      }
      return data;
    }
    const local = getLocalJobs();
    return local.find(j => j.id === id) || null;
  },

  // 3. Create a new job vacancy
  async createJob(jobData: Omit<Job, 'id' | 'created_at'>): Promise<Job> {
    const client = getSupabaseClient();
    const newJob: Job = {
      ...jobData,
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 11),
      status: 'ACTIVE',
      created_at: new Date().toISOString()
    };

    if (client) {
      const { data, error } = await client
        .from('jobs')
        .insert([
          {
            id: newJob.id,
            title: newJob.title,
            department: newJob.department,
            location: newJob.location,
            description: newJob.description,
            requirements: newJob.requirements,
            status: 'ACTIVE',
            expires_at: newJob.expires_at
          }
        ])
        .select()
        .single();

      if (error) {
        console.error('Supabase createJob failed, saving to local:', error);
        const local = getLocalJobs();
        local.push(newJob);
        localStorage.setItem(LOCAL_STORAGE_JOBS_KEY, JSON.stringify(local));
        return newJob;
      }
      return data;
    }

    const local = getLocalJobs();
    local.push(newJob);
    localStorage.setItem(LOCAL_STORAGE_JOBS_KEY, JSON.stringify(local));
    return newJob;
  },

  // 4. Manually close a job vacancy
  async closeJob(id: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (client) {
      const { error } = await client
        .from('jobs')
        .update({ status: 'CLOSED' })
        .eq('id', id);

      if (error) {
        console.error(`Supabase closeJob (${id}) failed, modifying local fallback:`, error);
        return this.closeLocalJob(id);
      }
      return true;
    }
    return this.closeLocalJob(id);
  },

  closeLocalJob(id: string): boolean {
    const jobs = getLocalJobs();
    const index = jobs.findIndex(j => j.id === id);
    if (index !== -1) {
      jobs[index].status = 'CLOSED';
      localStorage.setItem(LOCAL_STORAGE_JOBS_KEY, JSON.stringify(jobs));
      return true;
    }
    return false;
  },

  // 5. Submit a candidate application
  async submitApplication(appData: Omit<Application, 'id' | 'status' | 'created_at'>): Promise<Application> {
    const client = getSupabaseClient();
    const newApp: Application = {
      ...appData,
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 11),
      status: 'PENDING',
      created_at: new Date().toISOString()
    };

    if (client) {
      const { data, error } = await client
        .from('applications')
        .insert([
          {
            id: newApp.id,
            job_id: newApp.job_id,
            full_name: newApp.full_name,
            email: newApp.email,
            phone: newApp.phone,
            qualification: newApp.qualification,
            experience: Number(newApp.experience),
            skills: newApp.skills,
            cover_letter: newApp.cover_letter,
            status: 'PENDING',
            cv_path: newApp.cv_path
          }
        ])
        .select()
        .single();

      if (error) {
        console.error('Supabase submitApplication failed, saving to local:', error);
        // Save to local storage as fallback
        const local = getLocalApps();
        local.push(newApp);
        saveLocalApps(local);
        
        // Create initial PENDING timeline record
        await this.addApplicationHistory(newApp.id, 'PENDING', 'Application submitted successfully');
        return newApp;
      }

      // Create initial PENDING timeline record
      await this.addApplicationHistory(newApp.id, 'PENDING', 'Application submitted successfully');
      return data;
    }

    const local = getLocalApps();
    local.push(newApp);
    saveLocalApps(local);
    
    // Create initial PENDING timeline record
    await this.addApplicationHistory(newApp.id, 'PENDING', 'Application submitted successfully');
    return newApp;
  },

  // 6. Fetch all applications
  async getApplications(): Promise<Application[]> {
    const client = getSupabaseClient();
    if (client) {
      const { data, error } = await client
        .from('applications')
        .select('*, job_id, jobs(*)') // joins the jobs table
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase getApplications failed, falling back to local:', error);
        return this.getLocalApplicationsWithJobs();
      }
      
      // Map returned supabase join structure to Application type
      return data.map((item: any) => ({
        ...item,
        job: item.jobs || null
      }));
    }

    return this.getLocalApplicationsWithJobs();
  },

  // 7. Fetch application detail by ID
  async getApplicationById(id: string): Promise<Application | null> {
    const client = getSupabaseClient();
    if (client) {
      const { data, error } = await client
        .from('applications')
        .select('*, job_id, jobs(*)')
        .eq('id', id)
        .single();

      if (error) {
        console.error(`Supabase getApplicationById (${id}) failed, falling back to local:`, error);
        const apps = this.getLocalApplicationsWithJobs();
        return apps.find(a => a.id === id) || null;
      }

      return {
        ...data,
        job: data.jobs || null
      };
    }

    const apps = this.getLocalApplicationsWithJobs();
    return apps.find(a => a.id === id) || null;
  },

  // 8. Fetch application by email
  async getApplicationsByEmail(email: string): Promise<Application[]> {
    const client = getSupabaseClient();
    const cleanEmail = email.trim().toLowerCase();
    
    if (client) {
      const { data, error } = await client
        .from('applications')
        .select('*, job_id, jobs(*)')
        .ilike('email', cleanEmail);

      if (error) {
        console.error(`Supabase getApplicationsByEmail failed for ${email}, using local:`, error);
        return this.getLocalApplicationsWithJobs().filter(a => a.email.toLowerCase() === cleanEmail);
      }
      
      return data.map((item: any) => ({
        ...item,
        job: item.jobs || null
      }));
    }
    
    return this.getLocalApplicationsWithJobs().filter(a => a.email.toLowerCase() === cleanEmail);
  },

  // 9. Update status of application
  async updateApplicationStatus(id: string, status: ApplicationStatus): Promise<boolean> {
    const client = getSupabaseClient();
    const desc = status === 'SHORTLISTED' 
      ? 'Candidate shortlisted by HR' 
      : 'Application rejected by HR';

    if (client) {
      const { error } = await client
        .from('applications')
        .update({ status })
        .eq('id', id);

      if (error) {
        console.error(`Supabase updateApplicationStatus (${id}) failed, modifying local fallback:`, error);
        const ok = this.updateLocalApplicationStatus(id, status);
        if (ok) {
          await this.addApplicationHistory(id, status, desc);
        }
        return ok;
      }
      
      await this.addApplicationHistory(id, status, desc);
      return true;
    }

    const ok = this.updateLocalApplicationStatus(id, status);
    if (ok) {
      await this.addApplicationHistory(id, status, desc);
    }
    return ok;
  },

  // 10. CV Storage Upload
  async uploadCV(file: File): Promise<string> {
    const client = getSupabaseClient();
    const fileExt = file.name.split('.').pop();
    const uniqueId = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 11);
    const fileName = `${uniqueId}.${fileExt}`;

    if (client) {
      try {
        const { data, error } = await client.storage
          .from('cvs')
          .upload(fileName, file, {
            cacheControl: '3600',
            upsert: false
          });

        if (error) {
          console.warn('Supabase Storage upload failed, utilizing mock path for local simulation:', error);
          return URL.createObjectURL(file);
        }
        
        // Obtain public URL
        const { data: publicUrlData } = client.storage
          .from('cvs')
          .getPublicUrl(fileName);
          
        return publicUrlData.publicUrl || fileName;
      } catch (err) {
        console.error('Supabase CV upload catch:', err);
        return URL.createObjectURL(file);
      }
    }

    return URL.createObjectURL(file);
  },

  // 11. Application History Logs (Timeline)
  async getApplicationHistory(applicationId: string): Promise<ApplicationHistory[]> {
    const client = getSupabaseClient();
    if (client) {
      const { data, error } = await client
        .from('application_history')
        .select('*')
        .eq('application_id', applicationId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Supabase getApplicationHistory failed, using local:', error);
        return getLocalHistory()
          .filter(h => h.application_id === applicationId)
          .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      }
      return data;
    }
    return getLocalHistory()
      .filter(h => h.application_id === applicationId)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  },

  async addApplicationHistory(applicationId: string, status: ApplicationStatus, description: string): Promise<ApplicationHistory> {
    const client = getSupabaseClient();
    const newHistory: ApplicationHistory = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 11),
      application_id: applicationId,
      status,
      description,
      created_at: new Date().toISOString()
    };

    if (client) {
      const { data, error } = await client
        .from('application_history')
        .insert([newHistory])
        .select()
        .single();

      if (error) {
        console.error('Supabase addApplicationHistory failed, saving to local:', error);
        const local = getLocalHistory();
        local.push(newHistory);
        saveLocalHistory(local);
        return newHistory;
      }
      return data;
    }

    const local = getLocalHistory();
    local.push(newHistory);
    saveLocalHistory(local);
    return newHistory;
  },

  // 12. Messaging System
  async getMessages(applicationId: string): Promise<Message[]> {
    const client = getSupabaseClient();
    if (client) {
      const { data, error } = await client
        .from('messages')
        .select('*')
        .eq('application_id', applicationId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Supabase getMessages failed, using local:', error);
        return getLocalMessages()
          .filter(m => m.application_id === applicationId)
          .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      }
      return data;
    }
    return getLocalMessages()
      .filter(m => m.application_id === applicationId)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  },

  async addMessage(applicationId: string, senderType: 'HR' | 'CANDIDATE', message: string): Promise<Message> {
    const client = getSupabaseClient();
    const newMessage: Message = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 11),
      application_id: applicationId,
      sender_type: senderType,
      message,
      created_at: new Date().toISOString()
    };

    if (client) {
      const { data, error } = await client
        .from('messages')
        .insert([newMessage])
        .select()
        .single();

      if (error) {
        console.error('Supabase addMessage failed, saving to local:', error);
        const local = getLocalMessages();
        local.push(newMessage);
        saveLocalMessages(local);
        return newMessage;
      }
      return data;
    }

    const local = getLocalMessages();
    local.push(newMessage);
    saveLocalMessages(local);
    return newMessage;
  },

  // Helper: local apps with jobs joined
  getLocalApplicationsWithJobs(): Application[] {
    const apps = getLocalApps();
    const jobs = getLocalJobs();
    return apps.map(app => ({
      ...app,
      job: jobs.find(j => j.id === app.job_id)
    }));
  },

  // Helper: local update status
  updateLocalApplicationStatus(id: string, status: ApplicationStatus): boolean {
    const apps = getLocalApps();
    const index = apps.findIndex(a => a.id === id);
    if (index !== -1) {
      apps[index].status = status;
      saveLocalApps(apps);
      return true;
    }
    return false;
  }
};
