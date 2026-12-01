'use client';

import { useActionState } from 'react';
import { signInAdmin, type AdminAuthState } from '@/app/actions/admin';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AlertCircle, Loader2, Lock } from 'lucide-react';

const initialState: AdminAuthState = {};

export function AdminLoginForm() {
  const [state, formAction, isPending] = useActionState(signInAdmin, initialState);

  return (
    <Card className="mx-auto w-full max-w-md border-waterford-line bg-waterford-white shadow-[0_16px_44px_rgba(0,0,0,0.08)]">
      <CardHeader className="space-y-2 pb-2">
        <div className="inline-flex size-11 items-center justify-center rounded-xl bg-waterford-gold/20 text-waterford-gold-dark">
          <Lock className="size-5" />
        </div>
        <CardTitle className="text-2xl font-black text-waterford-black">
          Staff &amp; Admin Sign In
        </CardTitle>
        <CardDescription className="text-waterford-muted">
          Sign in with your Waterford staff account to post school updates and manage parent inquiries.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-4">
        <form action={formAction} className="grid gap-4">
          {state.error && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-red-900">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
              <p className="text-sm font-semibold">{state.error}</p>
            </div>
          )}

          <div className="grid gap-2">
            <label htmlFor="admin-email" className="text-sm font-extrabold text-waterford-black">
              Staff Email
            </label>
            <Input
              id="admin-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="admin@waterford.co.zw"
              className="min-h-[46px] rounded-lg border-[#d7cfbd] bg-[#fffdf8]"
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="admin-password" className="text-sm font-extrabold text-waterford-black">
              Password
            </label>
            <Input
              id="admin-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter password"
              className="min-h-[46px] rounded-lg border-[#d7cfbd] bg-[#fffdf8]"
            />
          </div>

          <Button
            type="submit"
            disabled={isPending}
            className="mt-2 min-h-[48px] cursor-pointer rounded-lg bg-waterford-gold font-black text-waterford-black hover:bg-waterford-gold-dark disabled:opacity-70"
          >
            {isPending ? (
              <span className="flex items-center gap-2">
                <Loader2 className="size-4 animate-spin" /> Signing In...
              </span>
            ) : (
              'Sign In to Admin Portal'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
