-- ==============================================================================
-- Waterford Junior & Pre-School Database Schema (Idempotent - Safe to re-run)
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

ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert into contact_inquiries" ON public.contact_inquiries;
CREATE POLICY "Allow public insert into contact_inquiries"
    ON public.contact_inquiries
    FOR INSERT
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated staff to read contact_inquiries" ON public.contact_inquiries;
CREATE POLICY "Allow authenticated staff to read contact_inquiries"
    ON public.contact_inquiries
    FOR SELECT
    TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Allow authenticated staff to update contact_inquiries" ON public.contact_inquiries;
CREATE POLICY "Allow authenticated staff to update contact_inquiries"
    ON public.contact_inquiries
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated staff to delete contact_inquiries" ON public.contact_inquiries;
CREATE POLICY "Allow authenticated staff to delete contact_inquiries"
    ON public.contact_inquiries
    FOR DELETE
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

ALTER TABLE public.admissions_applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert into admissions_applications" ON public.admissions_applications;
CREATE POLICY "Allow public insert into admissions_applications"
    ON public.admissions_applications
    FOR INSERT
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated staff to read admissions_applications" ON public.admissions_applications;
CREATE POLICY "Allow authenticated staff to read admissions_applications"
    ON public.admissions_applications
    FOR SELECT
    TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Allow authenticated staff to update admissions_applications" ON public.admissions_applications;
CREATE POLICY "Allow authenticated staff to update admissions_applications"
    ON public.admissions_applications
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated staff to delete admissions_applications" ON public.admissions_applications;
CREATE POLICY "Allow authenticated staff to delete admissions_applications"
    ON public.admissions_applications
    FOR DELETE
    TO authenticated
    USING (true);


-- 3. School Updates Table (Photos, Videos, and Text Announcements)
CREATE TABLE IF NOT EXISTS public.school_updates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT NOT NULL DEFAULT '',
    media_type TEXT NOT NULL DEFAULT 'text' CHECK (media_type IN ('text', 'photo', 'video')),
    media_url TEXT,
    storage_path TEXT,
    category TEXT NOT NULL DEFAULT 'announcement' CHECK (category IN ('announcement', 'event', 'classroom', 'gallery')),
    show_in_gallery BOOLEAN NOT NULL DEFAULT true,
    is_published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.school_updates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read published school_updates" ON public.school_updates;
CREATE POLICY "Allow public read published school_updates"
    ON public.school_updates
    FOR SELECT
    USING (is_published = true);

DROP POLICY IF EXISTS "Allow authenticated staff full access to school_updates" ON public.school_updates;
CREATE POLICY "Allow authenticated staff full access to school_updates"
    ON public.school_updates
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);


-- 4. Legacy Announcements Table (Kept for backward compatibility)
CREATE TABLE IF NOT EXISTS public.announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read active announcements" ON public.announcements;
CREATE POLICY "Allow public read active announcements"
    ON public.announcements
    FOR SELECT
    USING (is_active = true);

DROP POLICY IF EXISTS "Allow authenticated staff full access to announcements" ON public.announcements;
CREATE POLICY "Allow authenticated staff full access to announcements"
    ON public.announcements
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);


-- 5. Storage Bucket for School Photos & Videos
INSERT INTO storage.buckets (id, name, public)
VALUES ('school-media', 'school-media', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public read school-media" ON storage.objects;
CREATE POLICY "Public read school-media"
    ON storage.objects
    FOR SELECT
    USING (bucket_id = 'school-media');

DROP POLICY IF EXISTS "Authenticated upload school-media" ON storage.objects;
CREATE POLICY "Authenticated upload school-media"
    ON storage.objects
    FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'school-media');

DROP POLICY IF EXISTS "Authenticated update school-media" ON storage.objects;
CREATE POLICY "Authenticated update school-media"
    ON storage.objects
    FOR UPDATE
    TO authenticated
    USING (bucket_id = 'school-media')
    WITH CHECK (bucket_id = 'school-media');

DROP POLICY IF EXISTS "Authenticated delete school-media" ON storage.objects;
CREATE POLICY "Authenticated delete school-media"
    ON storage.objects
    FOR DELETE
    TO authenticated
    USING (bucket_id = 'school-media');
