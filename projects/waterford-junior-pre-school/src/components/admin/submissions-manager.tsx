'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  deleteAdmissionsApplication,
  deleteContactInquiry,
  updateAdmissionsStatus,
  updateContactStatus,
  type AdmissionsStatus,
  type ContactStatus,
} from '@/app/actions/admin';
import type { AdmissionsApplication, ContactInquiry } from '@/components/admin/types';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Mail, Phone, Trash2, Search, GraduationCap, MessageSquare } from 'lucide-react';

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-ZW', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const ADMISSIONS_STATUS_STYLES: Record<AdmissionsStatus, string> = {
  pending: 'bg-amber-100 text-amber-900',
  under_review: 'bg-blue-100 text-blue-900',
  accepted: 'bg-green-100 text-green-900',
  waitlisted: 'bg-purple-100 text-purple-900',
  declined: 'bg-red-100 text-red-900',
};

const CONTACT_STATUS_STYLES: Record<ContactStatus, string> = {
  new: 'bg-amber-100 text-amber-900',
  in_progress: 'bg-blue-100 text-blue-900',
  resolved: 'bg-green-100 text-green-900',
};

export function AdmissionsManager({
  applications,
}: {
  applications: AdmissionsApplication[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = applications.filter((app) => {
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      app.parent_name.toLowerCase().includes(q) ||
      app.child_name.toLowerCase().includes(q) ||
      app.parent_email.toLowerCase().includes(q) ||
      app.parent_phone.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const handleStatusChange = async (id: string, status: AdmissionsStatus) => {
    setBusyId(id);
    await updateAdmissionsStatus(id, status);
    router.refresh();
    setBusyId(null);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete admission inquiry from ${name}?`)) return;
    setBusyId(id);
    await deleteAdmissionsApplication(id);
    router.refresh();
    setBusyId(null);
  };

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-waterford-muted" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search parent, child, email, or phone..."
            className="pl-9 min-h-[42px] bg-white border-waterford-line"
          />
        </div>
        <div className="w-48">
          <Select
            value={statusFilter}
            onValueChange={(val) => {
              if (val) setStatusFilter(val);
            }}
          >
            <SelectTrigger className="min-h-[42px] bg-white border-waterford-line">
              <SelectValue placeholder="Filter status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="under_review">Under Review</SelectItem>
              <SelectItem value="accepted">Accepted</SelectItem>
              <SelectItem value="waitlisted">Waitlisted</SelectItem>
              <SelectItem value="declined">Declined</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="border-dashed border-waterford-line bg-waterford-white">
          <CardContent className="py-12 text-center text-waterford-muted">
            <GraduationCap className="mx-auto mb-2 size-8 text-waterford-muted/50" />
            No matching admissions submissions found.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map((app) => (
            <Card key={app.id} className="border-waterford-line bg-waterford-white shadow-sm">
              <CardContent className="grid gap-3 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base font-black text-waterford-black m-0">
                        {app.parent_name}
                      </h4>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold capitalize ${
                          ADMISSIONS_STATUS_STYLES[app.status]
                        }`}
                      >
                        {app.status.replace('_', ' ')}
                      </span>
                      <span className="rounded-full bg-waterford-gold/25 px-2.5 py-0.5 text-xs font-bold uppercase text-waterford-black">
                        {app.grade_level}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-waterford-charcoal">
                      Child: {app.child_name}
                    </p>
                    <p className="text-xs text-waterford-muted">
                      Submitted {formatDateTime(app.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="w-40">
                      <Select
                        value={app.status}
                        disabled={busyId === app.id}
                        onValueChange={(val) => {
                          if (val) handleStatusChange(app.id, val as AdmissionsStatus);
                        }}
                      >
                        <SelectTrigger className="h-9 bg-[#fffdf8] border-[#d7cfbd] text-xs font-bold">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="under_review">Under Review</SelectItem>
                          <SelectItem value="accepted">Accepted</SelectItem>
                          <SelectItem value="waitlisted">Waitlisted</SelectItem>
                          <SelectItem value="declined">Declined</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={busyId === app.id}
                      onClick={() => handleDelete(app.id, app.parent_name)}
                      className="cursor-pointer border-red-200 text-red-700 hover:bg-red-50"
                      aria-label="Delete application"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-waterford-charcoal">
                  <a
                    href={`tel:${app.parent_phone}`}
                    className="inline-flex items-center gap-1.5 font-semibold hover:text-waterford-gold-dark"
                  >
                    <Phone className="size-3.5 text-waterford-gold-dark" />
                    {app.parent_phone}
                  </a>
                  <a
                    href={`mailto:${app.parent_email}`}
                    className="inline-flex items-center gap-1.5 font-semibold hover:text-waterford-gold-dark"
                  >
                    <Mail className="size-3.5 text-waterford-gold-dark" />
                    {app.parent_email}
                  </a>
                </div>

                {app.special_notes && (
                  <p className="rounded-lg bg-waterford-paper p-3 text-sm text-waterford-charcoal whitespace-pre-line m-0">
                    {app.special_notes}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function ContactInquiriesManager({ inquiries }: { inquiries: ContactInquiry[] }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = inquiries.filter((inq) => {
    const matchesStatus = statusFilter === 'all' || inq.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      inq.name.toLowerCase().includes(q) ||
      inq.email.toLowerCase().includes(q) ||
      (inq.phone ?? '').toLowerCase().includes(q) ||
      inq.message.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const handleStatusChange = async (id: string, status: ContactStatus) => {
    setBusyId(id);
    await updateContactStatus(id, status);
    router.refresh();
    setBusyId(null);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete message from ${name}?`)) return;
    setBusyId(id);
    await deleteContactInquiry(id);
    router.refresh();
    setBusyId(null);
  };

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-waterford-muted" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone, or message..."
            className="pl-9 min-h-[42px] bg-white border-waterford-line"
          />
        </div>
        <div className="w-48">
          <Select
            value={statusFilter}
            onValueChange={(val) => {
              if (val) setStatusFilter(val);
            }}
          >
            <SelectTrigger className="min-h-[42px] bg-white border-waterford-line">
              <SelectValue placeholder="Filter status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="border-dashed border-waterford-line bg-waterford-white">
          <CardContent className="py-12 text-center text-waterford-muted">
            <MessageSquare className="mx-auto mb-2 size-8 text-waterford-muted/50" />
            No matching contact messages found.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map((inq) => (
            <Card key={inq.id} className="border-waterford-line bg-waterford-white shadow-sm">
              <CardContent className="grid gap-3 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base font-black text-waterford-black m-0">
                        {inq.name}
                      </h4>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold capitalize ${
                          CONTACT_STATUS_STYLES[inq.status]
                        }`}
                      >
                        {inq.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-waterford-muted mt-0.5">
                      Received {formatDateTime(inq.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="w-36">
                      <Select
                        value={inq.status}
                        disabled={busyId === inq.id}
                        onValueChange={(val) => {
                          if (val) handleStatusChange(inq.id, val as ContactStatus);
                        }}
                      >
                        <SelectTrigger className="h-9 bg-[#fffdf8] border-[#d7cfbd] text-xs font-bold">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new">New</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="resolved">Resolved</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={busyId === inq.id}
                      onClick={() => handleDelete(inq.id, inq.name)}
                      className="cursor-pointer border-red-200 text-red-700 hover:bg-red-50"
                      aria-label="Delete inquiry"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-waterford-charcoal">
                  <a
                    href={`mailto:${inq.email}`}
                    className="inline-flex items-center gap-1.5 font-semibold hover:text-waterford-gold-dark"
                  >
                    <Mail className="size-3.5 text-waterford-gold-dark" />
                    {inq.email}
                  </a>
                  {inq.phone && (
                    <a
                      href={`tel:${inq.phone}`}
                      className="inline-flex items-center gap-1.5 font-semibold hover:text-waterford-gold-dark"
                    >
                      <Phone className="size-3.5 text-waterford-gold-dark" />
                      {inq.phone}
                    </a>
                  )}
                </div>

                <p className="rounded-lg bg-waterford-paper p-3 text-sm text-waterford-charcoal whitespace-pre-line m-0">
                  {inq.message}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
