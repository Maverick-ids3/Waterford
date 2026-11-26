'use server';

import { createClient } from '@/lib/supabase/server';

export type AdmissionsFormState = {
  success?: boolean;
  message?: string;
  error?: string;
};

export async function submitAdmissionsForm(
  prevState: AdmissionsFormState,
  formData: FormData
): Promise<AdmissionsFormState> {
  const parent_name = formData.get('name') as string;
  const parent_email = formData.get('email') as string;
  const grade_level = (formData.get('grade') as string) || 'Pre-School';
  const special_notes = formData.get('message') as string;

  if (!parent_name || !parent_email) {
    return { error: 'Please provide your name and email address.' };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from('admissions_applications').insert([
      {
        parent_name,
        parent_email,
        parent_phone: (formData.get('phone') as string) || 'Not provided',
        child_name: (formData.get('child_name') as string) || parent_name + ' Child',
        grade_level,
        special_notes,
      },
    ]);

    if (error) {
      console.error('Supabase error inserting admissions inquiry:', error);
      return { error: 'Unable to submit inquiry. Please try again or call our admissions office.' };
    }

    return {
      success: true,
      message: 'Inquiry received! We look forward to welcoming your family to Waterford.',
    };
  } catch (err) {
    console.error('Unexpected error:', err);
    return { error: 'An unexpected error occurred. Please try again later.' };
  }
}
