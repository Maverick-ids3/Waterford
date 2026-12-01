'use server';

import { createClient } from '@/lib/supabase/server';

export type ContactFormState = {
  success?: boolean;
  message?: string;
  error?: string;
};

export async function submitContactForm(
  prevState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const name = (formData.get('name') as string | null)?.trim() ?? '';
  const email = (formData.get('email') as string | null)?.trim() ?? '';
  const phone = (formData.get('phone') as string | null)?.trim() || null;
  const message = (formData.get('message') as string | null)?.trim() ?? '';

  if (!name || !email || !message) {
    return { error: 'Please fill in all required fields (Name, Email, Message).' };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from('contact_inquiries').insert([
      {
        name,
        email,
        phone,
        message,
      },
    ]);

    if (error) {
      console.error('Supabase error inserting contact inquiry:', error);
      return { error: 'Unable to send message right now. Please try again or WhatsApp us directly.' };
    }

    return {
      success: true,
      message: 'Thank you! Your message has been received. Our team will contact you shortly.',
    };
  } catch (err) {
    console.error('Unexpected error:', err);
    return { error: 'An unexpected error occurred. Please try again later.' };
  }
}
