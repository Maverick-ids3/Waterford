import Link from 'next/link';
import Image from 'next/image';
import type { SchoolUpdate } from '@/components/admin/types';
import { parseVideoSource } from '@/lib/video-utils';
import { SectionWrapper } from '@/components/section-wrapper';
import { Card, CardContent } from '@/components/ui/card';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-ZW', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function SchoolUpdatesSection({
  updates,
  eyebrow = 'School Updates',
  heading = 'Latest news, photos, and videos.',
  showGalleryLink = true,
}: {
  updates: SchoolUpdate[];
  eyebrow?: string;
  heading?: string;
  showGalleryLink?: boolean;
}) {
  if (!updates || updates.length === 0) {
    return null;
  }

  return (
    <section className="bg-waterford-white border-t border-waterford-line">
      <SectionWrapper as="div">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[720px]">
            <p className="mb-3 text-[0.78rem] font-black uppercase tracking-wide text-waterford-gold-dark">
              {eyebrow}
            </p>
            <h2 className="m-0 text-[clamp(2rem,5vw,3.2rem)] leading-[1.08]">
              {heading}
            </h2>
          </div>

          {showGalleryLink && (
            <Link
              href="/gallery"
              className="inline-flex border-b-[3px] border-waterford-gold font-black transition-transform hover:-translate-y-0.5"
            >
              View full gallery
            </Link>
          )}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {updates.map((item) => {
            const parsedVideo =
              item.media_type === 'video' ? parseVideoSource(item.media_url) : null;
            const isExternalPhoto =
              Boolean(item.media_url) &&
              item.media_url!.startsWith('http') &&
              !item.media_url!.includes('.supabase.co');

            return (
              <Card
                key={item.id}
                className="flex flex-col overflow-hidden border-waterford-line bg-waterford-paper/50 shadow-[0_8px_24px_rgba(0,0,0,0.04)]"
              >
                {item.media_type === 'photo' && item.media_url && (
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-waterford-charcoal">
                    <Image
                      src={item.media_url}
                      alt={item.title}
                      fill
                      unoptimized={isExternalPhoto}
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                )}

                {item.media_type === 'video' && parsedVideo && (
                  <div className="relative aspect-video w-full overflow-hidden bg-black">
                    {parsedVideo.kind === 'embed' ? (
                      <iframe
                        src={parsedVideo.embedUrl}
                        title={item.title}
                        loading="lazy"
                        className="h-full w-full"
                        allowFullScreen
                      />
                    ) : (
                      <video
                        src={parsedVideo.src}
                        controls
                        preload="metadata"
                        playsInline
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                )}

                <CardContent className="flex flex-1 flex-col gap-2.5 p-5">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wide text-waterford-muted">
                    <span className="rounded-full bg-waterford-gold/25 px-2.5 py-0.5 text-waterford-black">
                      {item.category}
                    </span>
                    <span>{formatDate(item.created_at)}</span>
                  </div>

                  <h3 className="m-0 text-lg font-black leading-snug text-waterford-black">
                    {item.title}
                  </h3>

                  {item.content && (
                    <p className="m-0 text-sm leading-relaxed text-waterford-muted whitespace-pre-line">
                      {item.content}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </SectionWrapper>
    </section>
  );
}
