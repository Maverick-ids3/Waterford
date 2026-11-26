'use client';

import { useActionState, useRef, useEffect } from 'react';
import { submitContactForm, type ContactFormState } from '@/app/actions/contact';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

const initialState: ContactFormState = {};

export function ContactForm() {
  const [state, formAction, isPending] = useActionState(submitContactForm, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success && formRef.current) {
      formRef.current.reset();
    }
  }, [state.success]);

  return (
    <Card className="border-waterford-line bg-waterford-white shadow-[0_12px_34px_rgba(0,0,0,0.06)]">
      <CardContent className="p-6">
        <form ref={formRef} action={formAction} className="grid gap-4">
          {state.success && (
            <div className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-green-900">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
              <p className="text-sm font-semibold">{state.message}</p>
            </div>
          )}

          {state.error && (
            <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-900">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <p className="text-sm font-semibold">{state.error}</p>
            </div>
          )}

          <div className="grid gap-2">
            <label htmlFor="contact-name" className="font-extrabold text-waterford-black">
              Name <span className="text-red-500">*</span>
            </label>
            <Input
              id="contact-name"
              type="text"
              name="name"
              required
              placeholder="Your name"
              className="min-h-[46px] rounded-lg border-[#d7cfbd] bg-[#fffdf8]"
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="contact-email" className="font-extrabold text-waterford-black">
              Email <span className="text-red-500">*</span>
            </label>
            <Input
              id="contact-email"
              type="email"
              name="email"
              required
              placeholder="you@example.com"
              className="min-h-[46px] rounded-lg border-[#d7cfbd] bg-[#fffdf8]"
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="contact-phone" className="font-extrabold text-waterford-black">
              Phone / WhatsApp (Optional)
            </label>
            <Input
              id="contact-phone"
              type="tel"
              name="phone"
              placeholder="+263..."
              className="min-h-[46px] rounded-lg border-[#d7cfbd] bg-[#fffdf8]"
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="contact-message" className="font-extrabold text-waterford-black">
              Message <span className="text-red-500">*</span>
            </label>
            <Textarea
              id="contact-message"
              name="message"
              required
              rows={5}
              placeholder="How can we help?"
              className="rounded-lg border-[#d7cfbd] bg-[#fffdf8] resize-y"
            />
          </div>

          <Button
            type="submit"
            disabled={isPending}
            className="min-h-[48px] rounded-lg bg-waterford-gold font-black text-waterford-black hover:bg-waterford-gold-dark cursor-pointer disabled:opacity-70"
          >
            {isPending ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Sending Message...
              </span>
            ) : (
              'Send Message'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
