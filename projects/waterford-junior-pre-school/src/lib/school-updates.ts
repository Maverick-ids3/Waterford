import { createClient } from '@supabase/supabase-js';
import type { SchoolUpdate } from '@/components/admin/types';

export async function getPublishedSchoolUpdates(limit = 12): Promise<SchoolUpdate[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return [];
  }

  try {
    const supabase = createClient(url, key);
    const { data, error } = await supabase
      .from('school_updates')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      return [];
    }

    return (data ?? []) as SchoolUpdate[];
  } catch {
    return [];
  }
}
