import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { SectionWrapper } from '@/components/section-wrapper';
import { AdminLoginForm } from '@/components/admin/admin-login-form';

export const metadata: Metadata = {
  title: 'Staff Sign In',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect('/admin');
  }

  return (
    <section className="min-h-[70vh] bg-waterford-paper py-10">
      <SectionWrapper as="div" className="flex flex-col items-center justify-center">
        <AdminLoginForm />
      </SectionWrapper>
    </section>
  );
}
