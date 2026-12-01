'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export type AdminAuthState = {
  error?: string;
};

export type AdminActionResult = {
  success?: boolean;
  error?: string;
};

export type UpdateMediaType = 'text' | 'photo' | 'video';
export type UpdateCategory = 'announcement' | 'event' | 'classroom' | 'gallery';
export type ContactStatus = 'new' | 'in_progress' | 'resolved';
export type AdmissionsStatus =
  | 'pending'
  | 'under_review'
  | 'accepted'
  | 'waitlisted'
  | 'declined';

async function requireAuthenticatedAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error('Unauthorized: Please sign in to perform this action.');
  }

  return { supabase, user };
}

export async function signInAdmin(
  _prevState: AdminAuthState,
  formData: FormData
): Promise<AdminAuthState> {
  const email = (formData.get('email') as string | null)?.trim() ?? '';
  const password = (formData.get('password') as string | null) ?? '';

  if (!email || !password) {
    return { error: 'Please enter both your email and password.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: 'Invalid email or password. Please check your credentials.' };
  }

  revalidatePath('/admin');
  redirect('/admin');
}

export async function signOutAdmin() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/admin/login');
}

export async function createSchoolUpdate(input: {
  title: string;
  content: string;
  media_type: UpdateMediaType;
  media_url?: string | null;
  storage_path?: string | null;
  category: UpdateCategory;
  show_in_gallery: boolean;
  is_published: boolean;
}): Promise<AdminActionResult> {
  try {
    const { supabase } = await requireAuthenticatedAdmin();
    const title = input.title.trim();
    const content = input.content.trim();
    const mediaUrl = input.media_url?.trim() || null;

    if (!title) {
      return { error: 'Please enter a title for the update.' };
    }
    if (input.media_type === 'text' && !content) {
      return { error: 'Please enter text content for a text announcement.' };
    }
    if ((input.media_type === 'photo' || input.media_type === 'video') && !mediaUrl) {
      return { error: `Please upload or provide a ${input.media_type} URL.` };
    }

    const { error } = await supabase.from('school_updates').insert([
      {
        title,
        content,
        media_type: input.media_type,
        media_url: mediaUrl,
        storage_path: input.storage_path || null,
        category: input.category,
        show_in_gallery: input.media_type === 'photo' ? input.show_in_gallery : false,
        is_published: input.is_published,
      },
    ]);

    if (error) {
      console.error('Error creating school update:', error);
      return { error: error.message || 'Could not publish update.' };
    }

    revalidatePath('/');
    revalidatePath('/gallery');
    revalidatePath('/admin');
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unable to publish update.' };
  }
}

export async function toggleSchoolUpdatePublished(
  id: string,
  isPublished: boolean
): Promise<AdminActionResult> {
  try {
    const { supabase } = await requireAuthenticatedAdmin();
    const { error } = await supabase
      .from('school_updates')
      .update({ is_published: isPublished })
      .eq('id', id);

    if (error) {
      return { error: error.message };
    }

    revalidatePath('/');
    revalidatePath('/gallery');
    revalidatePath('/admin');
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unable to update status.' };
  }
}

export async function deleteSchoolUpdate(
  id: string,
  storagePath?: string | null
): Promise<AdminActionResult> {
  try {
    const { supabase } = await requireAuthenticatedAdmin();

    if (storagePath) {
      const { error: storageError } = await supabase.storage
        .from('school-media')
        .remove([storagePath]);
      if (storageError) {
        console.warn('Could not delete media file from storage:', storageError.message);
      }
    }

    const { error } = await supabase.from('school_updates').delete().eq('id', id);
    if (error) {
      return { error: error.message };
    }

    revalidatePath('/');
    revalidatePath('/gallery');
    revalidatePath('/admin');
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unable to delete update.' };
  }
}

export async function updateContactStatus(
  id: string,
  status: ContactStatus
): Promise<AdminActionResult> {
  try {
    const { supabase } = await requireAuthenticatedAdmin();
    const { error } = await supabase
      .from('contact_inquiries')
      .update({ status })
      .eq('id', id);

    if (error) {
      return { error: error.message };
    }

    revalidatePath('/admin');
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unable to update inquiry.' };
  }
}

export async function deleteContactInquiry(id: string): Promise<AdminActionResult> {
  try {
    const { supabase } = await requireAuthenticatedAdmin();
    const { error } = await supabase.from('contact_inquiries').delete().eq('id', id);

    if (error) {
      return { error: error.message };
    }

    revalidatePath('/admin');
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unable to delete inquiry.' };
  }
}

export async function updateAdmissionsStatus(
  id: string,
  status: AdmissionsStatus
): Promise<AdminActionResult> {
  try {
    const { supabase } = await requireAuthenticatedAdmin();
    const { error } = await supabase
      .from('admissions_applications')
      .update({ status })
      .eq('id', id);

    if (error) {
      return { error: error.message };
    }

    revalidatePath('/admin');
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unable to update application.' };
  }
}

export async function deleteAdmissionsApplication(id: string): Promise<AdminActionResult> {
  try {
    const { supabase } = await requireAuthenticatedAdmin();
    const { error } = await supabase
      .from('admissions_applications')
      .delete()
      .eq('id', id);

    if (error) {
      return { error: error.message };
    }

    revalidatePath('/admin');
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Unable to delete application.' };
  }
}
