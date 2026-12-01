'use client';

import { useState } from 'react';
import { signOutAdmin } from '@/app/actions/admin';
import type {
  AdmissionsApplication,
  ContactInquiry,
  SchoolUpdate,
} from '@/components/admin/types';
import { UpdatesManager } from '@/components/admin/updates-manager';
import {
  AdmissionsManager,
  ContactInquiriesManager,
} from '@/components/admin/submissions-manager';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  AlertTriangle,
  GraduationCap,
  LogOut,
  Megaphone,
  MessageSquare,
} from 'lucide-react';

type AdminTab = 'updates' | 'admissions' | 'contact';

export function AdminDashboard({
  userEmail,
  updates,
  admissions,
  inquiries,
  updatesTableMissing,
}: {
  userEmail: string;
  updates: SchoolUpdate[];
  admissions: AdmissionsApplication[];
  inquiries: ContactInquiry[];
  updatesTableMissing?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<AdminTab>('updates');

  const pendingAdmissionsCount = admissions.filter((a) => a.status === 'pending').length;
  const newInquiriesCount = inquiries.filter((c) => c.status === 'new').length;
  const publishedUpdatesCount = updates.filter((u) => u.is_published).length;

  return (
    <div className="grid gap-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-waterford-line pb-5">
        <div>
          <p className="mb-1 text-xs font-black uppercase tracking-wider text-waterford-gold-dark">
            Waterford Staff Portal
          </p>
          <h1 className="m-0 text-3xl font-black text-waterford-black">
            School Updates &amp; Submissions
          </h1>
          <p className="mt-1 text-sm text-waterford-muted">
            Signed in as <span className="font-bold text-waterford-charcoal">{userEmail}</span>
          </p>
        </div>

        <form action={signOutAdmin}>
          <Button
            type="submit"
            variant="outline"
            className="cursor-pointer border-waterford-line bg-waterford-white font-bold hover:bg-waterford-paper"
          >
            <LogOut className="mr-2 size-4" />
            Sign Out
          </Button>
        </form>
      </div>

      {updatesTableMissing && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-700" />
          <div className="text-sm">
            <p className="font-black m-0">Database Setup Step Needed</p>
            <p className="mt-1 m-0">
              Please run the updated <code className="font-bold">supabase/schema.sql</code> in your
              Supabase SQL Editor to create the <code className="font-bold">school_updates</code> table
              and <code className="font-bold">school-media</code> storage bucket.
            </p>
          </div>
        </div>
      )}

      {/* Overview Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-waterford-line bg-waterford-white">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-waterford-muted m-0">
                Published Updates
              </p>
              <p className="mt-1 text-3xl font-black text-waterford-black m-0">
                {publishedUpdatesCount}
              </p>
            </div>
            <div className="flex size-11 items-center justify-center rounded-xl bg-waterford-gold/25 text-waterford-gold-dark">
              <Megaphone className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-waterford-line bg-waterford-white">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-waterford-muted m-0">
                Admissions ({pendingAdmissionsCount} pending)
              </p>
              <p className="mt-1 text-3xl font-black text-waterford-black m-0">
                {admissions.length}
              </p>
            </div>
            <div className="flex size-11 items-center justify-center rounded-xl bg-waterford-gold/25 text-waterford-gold-dark">
              <GraduationCap className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-waterford-line bg-waterford-white">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-waterford-muted m-0">
                Contact Messages ({newInquiriesCount} new)
              </p>
              <p className="mt-1 text-3xl font-black text-waterford-black m-0">
                {inquiries.length}
              </p>
            </div>
            <div className="flex size-11 items-center justify-center rounded-xl bg-waterford-gold/25 text-waterford-gold-dark">
              <MessageSquare className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-waterford-line pb-3">
        {[
          {
            id: 'updates' as const,
            label: `School Updates (${updates.length})`,
            icon: Megaphone,
          },
          {
            id: 'admissions' as const,
            label: `Admissions (${admissions.length})`,
            icon: GraduationCap,
          },
          {
            id: 'contact' as const,
            label: `Contact Messages (${inquiries.length})`,
            icon: MessageSquare,
          },
        ].map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-black transition-colors cursor-pointer ${
                isActive
                  ? 'bg-waterford-gold text-waterford-black shadow-xs'
                  : 'bg-waterford-white text-waterford-charcoal border border-waterford-line hover:bg-waterford-paper'
              }`}
            >
              <Icon className="size-4" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      {activeTab === 'updates' && <UpdatesManager updates={updates} />}
      {activeTab === 'admissions' && <AdmissionsManager applications={admissions} />}
      {activeTab === 'contact' && <ContactInquiriesManager inquiries={inquiries} />}
    </div>
  );
}
