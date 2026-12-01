import type {
  AdmissionsStatus,
  ContactStatus,
  UpdateCategory,
  UpdateMediaType,
} from '@/app/actions/admin';

export interface SchoolUpdate {
  id: string;
  title: string;
  content: string;
  media_type: UpdateMediaType;
  media_url: string | null;
  storage_path: string | null;
  category: UpdateCategory;
  show_in_gallery: boolean;
  is_published: boolean;
  created_at: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  status: ContactStatus;
  created_at: string;
}

export interface AdmissionsApplication {
  id: string;
  parent_name: string;
  parent_email: string;
  parent_phone: string;
  child_name: string;
  child_dob: string | null;
  grade_level: string;
  home_address: string | null;
  special_notes: string | null;
  status: AdmissionsStatus;
  created_at: string;
}
