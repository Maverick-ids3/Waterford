'use client';

import { useActionState, useRef, useEffect, useState } from 'react';
import { submitAdmissionsForm, type AdmissionsFormState } from '@/app/actions/admissions';
import { Card, CardContent } from '@/components/ui/card';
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
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

const initialState: AdmissionsFormState = {};

export function AdmissionsForm() {
  const [state, formAction, isPending] = useActionState(submitAdmissionsForm, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const [grade, setGrade] = useState('pre-school');

  useEffect(() => {
    if (state.success && formRef.current) {
      formRef.current.reset();
      setGrade('pre-school');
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

          <input type="hidden" name="grade" value={grade} />

          <div className="grid gap-2">
            <label htmlFor="admissions-parent-name" className="font-extrabold text-waterford-black">
              Parent or Guardian Name <span className="text-red-500">*</span>
            </label>
            <Input
              id="admissions-parent-name"
              type="text"
              name="name"
              required
              placeholder="Full name"
              className="min-h-[46px] rounded-lg border-[#d7cfbd] bg-[#fffdf8]"
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="admissions-phone" className="font-extrabold text-waterford-black">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <Input
              id="admissions-phone"
              type="tel"
              name="phone"
              required
              placeholder="+263..."
              className="min-h-[46px] rounded-lg border-[#d7cfbd] bg-[#fffdf8]"
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="admissions-email" className="font-extrabold text-waterford-black">
              Email Address <span className="text-red-500">*</span>
            </label>
            <Input
              id="admissions-email"
              type="email"
              name="email"
              required
              placeholder="you@example.com"
              className="min-h-[46px] rounded-lg border-[#d7cfbd] bg-[#fffdf8]"
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="admissions-child-name" className="font-extrabold text-waterford-black">
              Child&apos;s Full Name (Optional)
            </label>
            <Input
              id="admissions-child-name"
              type="text"
              name="child_name"
              placeholder="Child's name"
              className="min-h-[46px] rounded-lg border-[#d7cfbd] bg-[#fffdf8]"
            />
          </div>

          <div className="grid gap-2">
            <label className="font-extrabold text-waterford-black">
              Child&apos;s Grade or Stage
            </label>
            <Select value={grade} onValueChange={(val) => { if (val) setGrade(val); }}>
              <SelectTrigger className="min-h-[46px] rounded-lg border-[#d7cfbd] bg-[#fffdf8]">
                <SelectValue placeholder="Select a stage" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pre-school">Pre-School (ECD A / ECD B)</SelectItem>
                <SelectItem value="grade-1">Grade 1</SelectItem>
                <SelectItem value="grade-2">Grade 2</SelectItem>
                <SelectItem value="grade-3">Grade 3</SelectItem>
                <SelectItem value="grade-4-plus">Grade 4+</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <label htmlFor="admissions-message" className="font-extrabold text-waterford-black">
              Message or Questions
            </label>
            <Textarea
              id="admissions-message"
              name="message"
              rows={4}
              placeholder="Tell us what you would like to know"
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
                <Loader2 className="h-4 w-4 animate-spin" /> Submitting Inquiry...
              </span>
            ) : (
              'Send Inquiry'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
