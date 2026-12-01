import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { SectionWrapper } from '@/components/section-wrapper';
import { AdminDashboard } from '@/components/admin/admin-dashboard';
import type {
  AdmissionsApplication,
  ContactInquiry,
  SchoolUpdate,
} from '@/components/admin/types';

export const metadata: Metadata = {
  title: 'Admin Portal',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  const [updatesRes, admissionsRes, inquiriesRes] = await Promise.all([
    supabase
      .from('school_updates')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('admissions_applications')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('contact_inquiries')
      .select('*')
      .order('created_at', { ascending: false }),
  ]);

  const updatesTableMissing = Boolean(
    updatesRes.error && updatesRes.error.message?.toLowerCase().includes('school_updates')
  );

  return (
    <section className="min-h-[80vh] bg-waterford-paper">
      <SectionWrapper as="div" className="py-10">
        <AdminDashboard
          userEmail={user.email ?? 'Staff'}
          updates={(updatesRes.data ?? []) as SchoolUpdate[]}
          admissions={(admissionsRes.data ?? []) as AdmissionsApplication[]}
          inquiries={(inquiriesRes.data ?? []) as ContactInquiry[]}
          updatesTableMissing={updatesTableMissing}
        />
      </SectionWrapper>
    </section>
  );
}
