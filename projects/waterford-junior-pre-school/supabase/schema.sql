-- ==============================================================================
-- Waterford Junior & Pre-School Database Schema
-- Run this script in your Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ==============================================================================

-- 1. Contact Inquiries Table
CREATE TABLE IF NOT EXISTS public.contact_inquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    subject TEXT,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'resolved')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;

-- Allow visitors (public) to insert contact inquiries
CREATE POLICY "Allow public insert into contact_inquiries" 
    ON public.contact_inquiries 
    FOR INSERT 
    WITH CHECK (true);

-- Allow authenticated users (admin/staff) to read and manage contact inquiries
CREATE POLICY "Allow authenticated staff to read contact_inquiries" 
    ON public.contact_inquiries 
    FOR SELECT 
    TO authenticated 
    USING (true);


-- 2. Admissions Applications Table
CREATE TABLE IF NOT EXISTS public.admissions_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_name TEXT NOT NULL,
    parent_email TEXT NOT NULL,
    parent_phone TEXT NOT NULL,
    child_name TEXT NOT NULL,
    child_dob DATE,
    grade_level TEXT NOT NULL,
    home_address TEXT,
    special_notes TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'accepted', 'waitlisted', 'declined')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.admissions_applications ENABLE ROW LEVEL SECURITY;

-- Allow visitors (public) to submit admission applications
CREATE POLICY "Allow public insert into admissions_applications" 
    ON public.admissions_applications 
    FOR INSERT 
    WITH CHECK (true);

-- Allow authenticated users (admin/staff) to read and manage admissions
CREATE POLICY "Allow authenticated staff to read admissions_applications" 
    ON public.admissions_applications 
    FOR SELECT 
    TO authenticated 
    USING (true);


-- 3. Announcements & Updates Table (Optional for school notices)
CREATE TABLE IF NOT EXISTS public.announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- Allow anyone to view active announcements
CREATE POLICY "Allow public read active announcements" 
    ON public.announcements 
    FOR SELECT 
    USING (is_active = true);

-- Allow authenticated staff to manage announcements
CREATE POLICY "Allow authenticated staff full access to announcements" 
    ON public.announcements 
    FOR ALL 
    TO authenticated 
    USING (true);
