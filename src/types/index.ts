export type JobStatus = 'ACTIVE' | 'CLOSED';

export interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  description: string;
  requirements: string; // Newline-separated requirements
  status?: JobStatus;    // Optional/default to ACTIVE
  expires_at?: string;   // ISO string or YYYY-MM-DD
  created_at?: string;
}

export type ApplicationStatus = 'PENDING' | 'SHORTLISTED' | 'REJECTED';

export interface Application {
  id: string;
  job_id: string;
  full_name: string;
  email: string;
  phone: string;
  qualification: string;
  experience: number; // Years of experience
  skills: string;
  cover_letter: string;
  status: ApplicationStatus;
  cv_path?: string;   // Path to uploaded CV in Supabase storage (or base64 / blob URL locally)
  created_at?: string;
  // Joined field for convenience
  job?: Job;
}

export interface ApplicationHistory {
  id: string;
  application_id: string;
  status: ApplicationStatus;
  description: string;
  created_at: string;
}

export interface Message {
  id: string;
  application_id: string;
  sender_type: 'HR' | 'CANDIDATE';
  message: string;
  created_at: string;
}
