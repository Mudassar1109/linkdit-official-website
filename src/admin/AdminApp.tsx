import React, { useCallback, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { ArrowUpRight, CheckCircle2, FileCode2, FileText, FolderOpen, LockKeyhole, ShieldCheck, WifiOff } from 'lucide-react';
import { adminSupabase, isAdminAuthConfigured } from './lib/supabase';
import AdminWorkspace from './AdminWorkspace';

type AdminProfile = {
  user_id: string;
  email: string;
  role: string;
  display_name: string | null;
  is_active: boolean;
};

type AccessState = 'checking' | 'allowed' | 'denied' | 'error';

function safeAuthMessage(message: string): string {
  if (/provider is not enabled|unsupported provider/i.test(message)) {
    return 'Google sign-in is not enabled for this Supabase project yet.';
  }
  if (/redirect_to|redirect url|not allowed/i.test(message)) {
    return 'This preview URL is not in the Supabase Auth redirect allow-list yet.';
  }
  if (/network|fetch/i.test(message)) return 'Could not reach the authentication service. Check your connection and try again.';
  return 'Google sign-in could not be started. Please try again.';
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.73 6C44.42 38.05 46.98 31.94 46.98 24.55Z" />
      <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.2A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.14 1.45-4.88 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
    </svg>
  );
}

function Feature({ icon: Icon, children }: { icon: React.ElementType; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/[0.09] text-sky-100 shadow-lg shadow-blue-950/20">
        <Icon size={21} strokeWidth={1.8} />
      </span>
      <p className="max-w-xl text-[15px] leading-6 text-blue-50/90">{children}</p>
    </div>
  );
}

export default function AdminApp() {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [accessState, setAccessState] = useState<AccessState>('checking');
  const [initializing, setInitializing] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkAdminAccess = useCallback(async (user: User | null) => {
    if (!adminSupabase || !user) {
      setProfile(null);
      setAccessState('denied');
      return;
    }

    setAccessState('checking');
    const { data, error: queryError } = await adminSupabase
      .from('admin_users')
      .select('user_id,email,role,display_name,is_active')
      .eq('user_id', user.id)
      .maybeSingle();

    if (queryError) {
      setProfile(null);
      setAccessState('error');
      setError('Could not verify administrator permissions. Please contact the system owner.');
      return;
    }

    const admin = (data as AdminProfile | null) ?? null;
    if (!admin || !admin.is_active) {
      setProfile(null);
      setAccessState('denied');
      return;
    }

    setProfile(admin);
    setAccessState('allowed');
  }, []);

  useEffect(() => {
    if (!adminSupabase) {
      setInitializing(false);
      setAccessState('error');
      return;
    }

    let alive = true;
    adminSupabase.auth.getSession().then(async ({ data, error: sessionError }) => {
      if (!alive) return;
      if (sessionError) setError('Could not restore your admin session. Please sign in again.');
      setSession(data.session);
      // The callback URL has now been consumed by the admin Supabase client.
      sessionStorage.removeItem('typodocs-admin-oauth-pending');
      await checkAdminAccess(data.session?.user ?? null);
      if (alive) setInitializing(false);
    });

    const { data: listener } = adminSupabase.auth.onAuthStateChange((event, nextSession) => {
      if (!alive) return;
      setSession(nextSession);
      if (event === 'SIGNED_OUT' || !nextSession) {
        setProfile(null);
        setAccessState('denied');
        setInitializing(false);
        return;
      }
      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'USER_UPDATED') {
        // Defer Supabase queries until the auth callback has returned.
        Promise.resolve().then(() => alive && checkAdminAccess(nextSession.user));
        setInitializing(false);
      }
    });

    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, [checkAdminAccess]);

  useEffect(() => {
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const created = !robots;
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    const previous = robots.content;
    robots.content = 'noindex, nofollow, noarchive';
    return () => {
      if (created) robots?.remove();
      else robots!.content = previous;
    };
  }, []);

  const signIn = async () => {
    if (!adminSupabase) return;
    setBusy(true);
    setError(null);
    // Preserve the intended auth client if the provider returns to the Supabase Site URL.
    sessionStorage.setItem('typodocs-admin-oauth-pending', '1');
    const { error: oauthError } = await adminSupabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        // The dedicated admin hostname serves the console at /. The hostname itself
        // selects AdminApp in src/App.tsx, so keep the OAuth callback on this exact origin.
        redirectTo: new URL('/', window.location.origin).toString(),
        queryParams: { prompt: 'select_account' },
      },
    });
    if (oauthError) {
      sessionStorage.removeItem('typodocs-admin-oauth-pending');
      setError(safeAuthMessage(oauthError.message));
      setBusy(false);
      return;
    }
    // OAuth navigates away; keep the button in its loading state.
  };

  const signOut = async () => {
    if (!adminSupabase) return;
    setBusy(true);
    const { error: signOutError } = await adminSupabase.auth.signOut({ scope: 'local' });
    setBusy(false);
    if (signOutError) setError('Sign-out failed. Please close this tab and try again.');
  };

  if (!isAdminAuthConfigured) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#08090d] p-6 text-white">
        <section className="max-w-lg rounded-2xl border border-white/10 bg-[#121318] p-8">
          <LockKeyhole className="mb-5 text-sky-400" size={30} />
          <h1 className="text-2xl font-bold">Admin sign-in is not configured</h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">The preview deployment is missing the public Supabase URL or publishable key. Add the existing website Supabase environment variables to this Preview environment, then redeploy.</p>
        </section>
      </main>
    );
  }

  if (initializing || (session && accessState === 'checking')) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#08090d] text-slate-300">
        <div className="flex items-center gap-3 text-sm"><span className="h-5 w-5 animate-spin rounded-full border-2 border-sky-400/30 border-t-sky-400" /> Verifying secure admin session…</div>
      </main>
    );
  }

  if (session && accessState === 'allowed' && profile) {
    return (
      <main className="min-h-screen bg-[#08090d] text-white">
        <header className="flex h-16 items-center justify-between border-b border-white/10 bg-[#101116] px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <img src="/icon-128.png?v=20261025" alt="" className="h-9 w-9 rounded-lg object-contain" />
            <div>
              <p className="text-sm font-extrabold tracking-[.14em]">TYPODOCS</p>
              <p className="text-[11px] text-slate-400">Admin panel</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-400 sm:inline">{profile.email || session.user.email}</span>
            <button onClick={signOut} disabled={busy} className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10 disabled:opacity-50">
              {busy ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </header>
        <AdminWorkspace session={session} profile={profile} onSignOut={() => void signOut()} />
      </main>
    );
  }

  if (session && accessState !== 'allowed') {
    return (
      <main className="grid min-h-screen place-items-center bg-[#08090d] p-6 text-white">
        <section className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#121318] p-8 shadow-2xl">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/10 text-amber-300"><ShieldCheck size={25} /></div>
          <h1 className="text-2xl font-bold">Administrator access required</h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">Google sign-in succeeded for <span className="text-slate-200">{session.user.email}</span>, but this account does not have an active entry in the admin access list. Ask the system owner to grant your admin role.</p>
          {error && <p role="alert" className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-200">{error}</p>}
          <button onClick={signOut} disabled={busy} className="mt-6 w-full rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 disabled:opacity-50">{busy ? 'Signing out…' : 'Sign out'}</button>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07080b] text-white lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section className="relative flex min-h-[560px] flex-col overflow-hidden bg-gradient-to-br from-[#061b4b] via-[#0c4695] to-[#087c9d] px-8 py-10 sm:px-12 lg:min-h-screen lg:px-[7.2%] lg:py-[4.1%]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-50" style={{ background: 'radial-gradient(ellipse at 15% 0%, rgba(31,125,255,.42), transparent 48%), radial-gradient(ellipse at 95% 100%, rgba(0,220,205,.26), transparent 44%)' }} />
        <div className="relative flex items-center gap-3">
          <img src="/icon-128.png?v=20261025" alt="" className="h-10 w-10 rounded-xl object-contain" />
          <div>
            <p className="text-[15px] font-extrabold tracking-[.16em]">TYPODOCS</p>
            <p className="text-xs font-medium text-blue-100/90">Admin console</p>
          </div>
        </div>

        <div className="relative my-auto max-w-[620px] py-16 lg:py-10">
          <p className="mb-4 text-xs font-bold uppercase tracking-[.22em] text-cyan-200">Private workspace</p>
          <h1 className="max-w-[570px] text-4xl font-extrabold leading-[1.12] tracking-[-.04em] sm:text-5xl">Write, Document & Publish with TypoDocs.</h1>
          <p className="mt-6 text-lg text-blue-50/90">An offline-first Markdown and rich-text editor for focused writing.</p>
          <div className="mt-12 space-y-5">
            <Feature icon={FileText}>Write in Markdown, rich text or plain text with live word counts.</Feature>
            <Feature icon={FolderOpen}>Organize documents with multi-tab editing, split view, bookmarks and outlines.</Feature>
            <Feature icon={WifiOff}>Work offline. Your .md and .txt files stay on your own computer.</Feature>
            <Feature icon={FileCode2}>Built for Windows 10/11 with a lean Tauri + Rust core.</Feature>
          </div>
        </div>

        <p className="relative text-sm text-blue-100/90">For authorized TypoDocs administrators only.</p>
      </section>

      <section className="flex min-h-[520px] items-center justify-center px-6 py-14 sm:px-10 lg:min-h-screen lg:px-12">
        <div className="w-full max-w-[530px] rounded-2xl border border-white/[.11] bg-[#111214] p-8 shadow-[0_24px_90px_rgba(0,0,0,.38)] sm:p-12">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-400/10 text-sky-300 ring-1 ring-sky-300/10"><LockKeyhole size={27} strokeWidth={1.8} /></div>
          <h2 className="mt-8 text-2xl font-bold tracking-tight sm:text-[27px]">Sign in to Admin</h2>
          <p className="mt-2 text-[15px] leading-6 text-slate-400">Continue with the Google account the TypoDocs team authorized for admin access.</p>

          {error && <p role="alert" className="mt-6 rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-sm leading-5 text-rose-200">{error}</p>}

          <button onClick={signIn} disabled={busy} className="mt-8 flex w-full items-center justify-center gap-3 rounded-full bg-white px-5 py-3.5 text-[15px] font-medium text-[#303134] shadow-sm transition hover:bg-slate-100 focus:outline-none focus:ring-4 focus:ring-sky-400/25 disabled:cursor-wait disabled:opacity-70">
            <GoogleMark />
            <span>{busy ? 'Connecting to Google…' : 'Sign in with Google'}</span>
            {!busy && <ArrowUpRight size={16} className="ml-auto text-slate-400" />}
          </button>

          <div className="mt-8 flex items-start gap-2.5 text-xs leading-5 text-slate-500">
            <LockKeyhole size={14} className="mt-0.5 shrink-0" />
            <p>Your session stays on this browser until you sign out or the session expires. No public admin registration is available.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
