'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  createSchoolUpdate,
  deleteSchoolUpdate,
  toggleSchoolUpdatePublished,
  type UpdateCategory,
  type UpdateMediaType,
} from '@/app/actions/admin';
import { parseVideoSource } from '@/lib/video-utils';
import type { SchoolUpdate } from '@/components/admin/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  FileText,
  Image as ImageIcon,
  Video,
  Upload,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50 MB

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-ZW', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function sanitizeFilename(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').toLowerCase();
}

export function UpdatesManager({ updates }: { updates: SchoolUpdate[] }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mediaType, setMediaType] = useState<UpdateMediaType>('text');
  const [category, setCategory] = useState<UpdateCategory>('announcement');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showInGallery, setShowInGallery] = useState(true);
  const [isPublished, setIsPublished] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const handleMediaTypeChange = (nextType: UpdateMediaType) => {
    setMediaType(nextType);
    setSelectedFile(null);
    setMediaUrlInput('');
    setFeedback(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setFeedback({
        type: 'error',
        text: 'File is larger than 50 MB. For large videos, paste a YouTube or Vimeo link instead.',
      });
      e.target.value = '';
      setSelectedFile(null);
      return;
    }
    setFeedback(null);
    setSelectedFile(file);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);

    try {
      let finalMediaUrl: string | null = mediaUrlInput.trim() || null;
      let storagePath: string | null = null;

      if ((mediaType === 'photo' || mediaType === 'video') && selectedFile) {
        const supabase = createClient();
        const folder = mediaType === 'photo' ? 'photos' : 'videos';
        storagePath = `${folder}/${Date.now()}-${sanitizeFilename(selectedFile.name)}`;

        const { error: uploadError } = await supabase.storage
          .from('school-media')
          .upload(storagePath, selectedFile, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          setFeedback({
            type: 'error',
            text: `Upload failed: ${uploadError.message}`,
          });
          setSubmitting(false);
          return;
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from('school-media').getPublicUrl(storagePath);
        finalMediaUrl = publicUrl;
      }

      const result = await createSchoolUpdate({
        title,
        content,
        media_type: mediaType,
        media_url: finalMediaUrl,
        storage_path: storagePath,
        category,
        show_in_gallery: showInGallery,
        is_published: isPublished,
      });

      if (result.error) {
        setFeedback({ type: 'error', text: result.error });
      } else {
        setFeedback({ type: 'success', text: 'School update saved and synced!' });
        setTitle('');
        setContent('');
        setMediaUrlInput('');
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        router.refresh();
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Something went wrong while saving.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublish = async (update: SchoolUpdate) => {
    setBusyId(update.id);
    const res = await toggleSchoolUpdatePublished(update.id, !update.is_published);
    if (res.error) {
      setFeedback({ type: 'error', text: res.error });
    } else {
      router.refresh();
    }
    setBusyId(null);
  };

  const handleDelete = async (update: SchoolUpdate) => {
    if (!window.confirm(`Delete "${update.title}"? This cannot be undone.`)) return;
    setBusyId(update.id);
    const res = await deleteSchoolUpdate(update.id, update.storage_path);
    if (res.error) {
      setFeedback({ type: 'error', text: res.error });
    } else {
      router.refresh();
    }
    setBusyId(null);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] items-start">
      {/* Create New Update Form */}
      <Card className="border-waterford-line bg-waterford-white shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl font-black text-waterford-black">
            Post New School Update
          </CardTitle>
          <CardDescription className="text-waterford-muted">
            Publish photos, videos, or text announcements directly to the website.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid gap-4">
            {feedback && (
              <div
                className={`flex items-start gap-2.5 rounded-lg border p-3.5 text-sm font-semibold ${
                  feedback.type === 'success'
                    ? 'border-green-200 bg-green-50 text-green-900'
                    : 'border-red-200 bg-red-50 text-red-900'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-green-600" />
                ) : (
                  <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Update Type Selector */}
            <div className="grid gap-2">
              <span className="text-sm font-extrabold text-waterford-black">Update Type</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'text' as const, label: 'Text', icon: FileText },
                  { id: 'photo' as const, label: 'Photo', icon: ImageIcon },
                  { id: 'video' as const, label: 'Video', icon: Video },
                ].map(({ id, label, icon: Icon }) => {
                  const active = mediaType === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleMediaTypeChange(id)}
                      className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
                        active
                          ? 'border-waterford-gold bg-waterford-gold text-waterford-black'
                          : 'border-[#d7cfbd] bg-[#fffdf8] text-waterford-charcoal hover:bg-waterford-paper'
                      }`}
                    >
                      <Icon className="size-4" />
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-2">
              <label htmlFor="update-title" className="text-sm font-extrabold text-waterford-black">
                Title <span className="text-red-500">*</span>
              </label>
              <Input
                id="update-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., 2027 Enrolment Open / Sports Day Highlights"
                className="min-h-[44px] rounded-lg border-[#d7cfbd] bg-[#fffdf8]"
              />
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-extrabold text-waterford-black">Category</label>
              <Select
                value={category}
                onValueChange={(val) => {
                  if (val) setCategory(val as UpdateCategory);
                }}
              >
                <SelectTrigger className="min-h-[44px] rounded-lg border-[#d7cfbd] bg-[#fffdf8]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="announcement">Announcement</SelectItem>
                  <SelectItem value="event">School Event</SelectItem>
                  <SelectItem value="classroom">Classroom Activity</SelectItem>
                  <SelectItem value="gallery">Gallery Moment</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Media Upload / URL Input */}
            {mediaType !== 'text' && (
              <div className="grid gap-3 rounded-xl border border-waterford-line bg-waterford-paper/60 p-4">
                <label className="text-sm font-extrabold text-waterford-black flex items-center gap-2">
                  <Upload className="size-4 text-waterford-gold-dark" />
                  {mediaType === 'photo'
                    ? 'Upload Photo File'
                    : 'Upload Video File (MP4 / WebM)'}
                </label>
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept={mediaType === 'photo' ? 'image/*' : 'video/*'}
                  onChange={handleFileChange}
                  className="cursor-pointer bg-white file:mr-3 file:rounded-md file:border-0 file:bg-waterford-gold/25 file:px-3 file:py-1 file:text-xs file:font-bold file:text-waterford-black"
                />
                {selectedFile && (
                  <p className="text-xs font-semibold text-waterford-muted">
                    Selected: {selectedFile.name} ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
                  </p>
                )}

                <div className="relative flex items-center py-1">
                  <div className="grow border-t border-waterford-line" />
                  <span className="mx-3 shrink text-xs font-bold uppercase text-waterford-muted">
                    or paste link
                  </span>
                  <div className="grow border-t border-waterford-line" />
                </div>

                <Input
                  type="url"
                  value={mediaUrlInput}
                  disabled={Boolean(selectedFile)}
                  onChange={(e) => setMediaUrlInput(e.target.value)}
                  placeholder={
                    mediaType === 'video'
                      ? 'https://www.youtube.com/watch?v=... or Vimeo link'
                      : 'https://example.com/photo.jpg'
                  }
                  className="min-h-[42px] rounded-lg border-[#d7cfbd] bg-white disabled:opacity-50"
                />

                {mediaType === 'photo' && (
                  <label className="flex items-center gap-2 text-sm font-semibold text-waterford-charcoal cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showInGallery}
                      onChange={(e) => setShowInGallery(e.target.checked)}
                      className="size-4 accent-waterford-gold-dark"
                    />
                    Also display this photo in the School Gallery
                  </label>
                )}
              </div>
            )}

            <div className="grid gap-2">
              <label htmlFor="update-content" className="text-sm font-extrabold text-waterford-black">
                Description / Text {mediaType === 'text' && <span className="text-red-500">*</span>}
              </label>
              <Textarea
                id="update-content"
                rows={4}
                required={mediaType === 'text'}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write details, dates, or a caption for parents..."
                className="rounded-lg border-[#d7cfbd] bg-[#fffdf8] resize-y"
              />
            </div>

            <label className="flex items-center gap-2 text-sm font-semibold text-waterford-charcoal cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="size-4 accent-waterford-gold-dark"
              />
              Publish immediately on the website
            </label>

            <Button
              type="submit"
              disabled={submitting}
              className="min-h-[48px] cursor-pointer rounded-lg bg-waterford-gold font-black text-waterford-black hover:bg-waterford-gold-dark disabled:opacity-70"
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="size-4 animate-spin" /> Uploading &amp; Saving...
                </span>
              ) : (
                'Post Update'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Existing Updates List */}
      <div className="grid gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black text-waterford-black m-0">
            Posted Updates ({updates.length})
          </h3>
        </div>

        {updates.length === 0 ? (
          <Card className="border-dashed border-waterford-line bg-waterford-white">
            <CardContent className="py-12 text-center text-waterford-muted">
              No updates posted yet. Use the form on the left to publish your first announcement, photo, or video.
            </CardContent>
          </Card>
        ) : (
          updates.map((item) => {
            const parsedVideo =
              item.media_type === 'video' ? parseVideoSource(item.media_url) : null;
            const isBusy = busyId === item.id;

            return (
              <Card key={item.id} className="border-waterford-line bg-waterford-white shadow-sm overflow-hidden">
                <CardContent className="grid gap-3 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-waterford-gold/25 px-2.5 py-0.5 text-xs font-extrabold uppercase text-waterford-black">
                          {item.media_type}
                        </span>
                        <span className="rounded-full bg-waterford-paper px-2.5 py-0.5 text-xs font-bold capitalize text-waterford-muted">
                          {item.category}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            item.is_published
                              ? 'bg-green-100 text-green-800'
                              : 'bg-zinc-200 text-zinc-700'
                          }`}
                        >
                          {item.is_published ? 'Published' : 'Hidden'}
                        </span>
                      </div>
                      <h4 className="text-base font-black text-waterford-black m-0">
                        {item.title}
                      </h4>
                      <p className="text-xs text-waterford-muted mt-0.5">
                        Posted {formatDate(item.created_at)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isBusy}
                        onClick={() => handleTogglePublish(item)}
                        className="cursor-pointer border-waterford-line"
                      >
                        {item.is_published ? (
                          <>
                            <EyeOff className="size-3.5 mr-1.5" /> Hide
                          </>
                        ) : (
                          <>
                            <Eye className="size-3.5 mr-1.5" /> Publish
                          </>
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isBusy}
                        onClick={() => handleDelete(item)}
                        className="cursor-pointer border-red-200 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>

                  {item.media_type === 'photo' && item.media_url && (
                    <div className="overflow-hidden rounded-lg border border-waterford-line bg-black/5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.media_url}
                        alt={item.title}
                        className="max-h-56 w-full object-cover"
                      />
                    </div>
                  )}

                  {item.media_type === 'video' && parsedVideo && (
                    <div className="overflow-hidden rounded-lg border border-waterford-line bg-black">
                      {parsedVideo.kind === 'embed' ? (
                        <iframe
                          src={parsedVideo.embedUrl}
                          title={item.title}
                          className="aspect-video w-full"
                          allowFullScreen
                        />
                      ) : (
                        <video
                          src={parsedVideo.src}
                          controls
                          preload="metadata"
                          className="max-h-60 w-full"
                        />
                      )}
                    </div>
                  )}

                  {item.content && (
                    <p className="text-sm text-waterford-charcoal whitespace-pre-line m-0">
                      {item.content}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
