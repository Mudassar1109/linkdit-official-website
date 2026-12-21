import React, { useState } from 'react';
import { PageId } from '../types';
import { PRODUCT_NAME } from '../data/websiteData';
import { useAuth } from '../lib/auth/AuthProvider';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  LogOut,
  Mail,
  ShieldAlert,
  User,
  CreditCard,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';

interface AccountPageProps {
  navigate: (page: PageId) => void;
}

const inputClass = 'input-base input-focus input-with-icon';
const labelClass = 'label-base';

const primaryButton = 'btn-primary';
const secondaryButton = 'btn-secondary';

type Feedback = { tone: 'success' | 'error'; message: string } | null;

const FeedbackMessage: React.FC<{ feedback: Feedback }> = ({ feedback }) => {
  if (!feedback) return null;
  if (feedback.tone === 'error') return <div className="form-message-error" role="alert">{feedback.message}</div>;
  return <div className="form-message-success" role="status">{feedback.message}</div>;
};

const Section: React.FC<{
  id?: string;
  title: string;
  description: string;
  children: React.ReactNode;
}> = ({ id, title, description, children }) => (
  <section id={id} className="card-base scroll-mt-24 p-5 sm:p-6 transition-shadow duration-200 hover:shadow-sm">
    <div className="mb-4 space-y-1 border-b border-line pb-4 dark:border-line-dark">
      <h2 className="font-display text-base font-bold tracking-tight text-ink dark:text-paper">{title}</h2>
      <p className="text-xs leading-relaxed text-ink-soft dark:text-paper/60">{description}</p>
    </div>
    {children}
  </section>
);

export const AccountPage: React.FC<AccountPageProps> = ({ navigate }) => {
  const {
    configured,
    initializing,
    user,
    profile,
    signOut,
    changeEmail,
    changePassword,
    updateProfile,
    deleteAccount,
  } = useAuth();

  const [displayName, setDisplayName] = useState(profile?.display_name ?? '');
  const avatarUrl = typeof user?.user_metadata?.avatar_url === 'string' ? user.user_metadata.avatar_url : '';
  const accountInitial = (profile?.display_name || user?.email || 'T').trim().charAt(0).toUpperCase();
  const [profileFeedback, setProfileFeedback] = useState<Feedback>(null);
  const [profileSaving, setProfileSaving] = useState(false);

  const [newEmail, setNewEmail] = useState('');
  const [emailFeedback, setEmailFeedback] = useState<Feedback>(null);
  const [emailSaving, setEmailSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordFeedback, setPasswordFeedback] = useState<Feedback>(null);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteFeedback, setDeleteFeedback] = useState<Feedback>(null);
  const [deleting, setDeleting] = useState(false);

  React.useEffect(() => {
    setDisplayName(profile?.display_name ?? '');
  }, [profile?.display_name]);

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setProfileFeedback(null);
    setProfileSaving(true);
    const result = await updateProfile(displayName);
    setProfileSaving(false);
    setProfileFeedback(
      result.error
        ? { tone: 'error', message: result.error }
        : { tone: 'success', message: 'Profile saved.' },
    );
  };

  const saveEmail = async (event: React.FormEvent) => {
    event.preventDefault();
    setEmailFeedback(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim())) {
      return setEmailFeedback({ tone: 'error', message: 'Enter a valid email address.' });
    }
    setEmailSaving(true);
    const result = await changeEmail(newEmail);
    setEmailSaving(false);
    if (result.error) return setEmailFeedback({ tone: 'error', message: result.error });
    setNewEmail('');
    setEmailFeedback({
      tone: 'success',
      message:
        'Confirmation sent. Check both your old and new inbox to approve the change. The address is not changed until confirmed.',
    });
  };

  const savePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setPasswordFeedback(null);
    if (newPassword !== confirmPassword) {
      return setPasswordFeedback({ tone: 'error', message: 'The new passwords do not match.' });
    }
    setPasswordSaving(true);
    const result = await changePassword(currentPassword, newPassword);
    setPasswordSaving(false);
    if (result.error) return setPasswordFeedback({ tone: 'error', message: result.error });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordFeedback({ tone: 'success', message: 'Password updated. Keep it private.' });
  };

  const confirmDelete = async (event: React.FormEvent) => {
    event.preventDefault();
    setDeleteFeedback(null);
    if (deleteConfirm !== 'DELETE') {
      return setDeleteFeedback({ tone: 'error', message: 'Type DELETE exactly to confirm.' });
    }
    if (!deletePassword) {
      return setDeleteFeedback({ tone: 'error', message: 'Enter your current password.' });
    }
    setDeleting(true);
    const result = await deleteAccount(deletePassword);
    setDeleting(false);
    if (result.error) return setDeleteFeedback({ tone: 'error', message: result.error });
    navigate('home');
  };

  if (initializing) {
    return (
      <div className="container-narrow flex items-center gap-2 py-24 text-sm text-ink-soft dark:text-paper/65">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading account…
      </div>
    );
  }

  if (!configured) {
    return (
      <div className="container-narrow py-20">
        <div className="callout-warning p-6">
          Accounts are not configured on this deployment. Set the public Supabase environment
          variables to enable sign-in and account management.
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-ink dark:text-paper">Sign in required</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft dark:text-paper/65">
          The Free plan does not need an account. Sign in to manage a Pro subscription, billing or
          your account settings.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={() => navigate('sign-in')} className={primaryButton}>
            Sign in <ArrowRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => navigate('sign-up')} className={secondaryButton}>
            Create an account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="font-sans">
      <header className="border-b border-line bg-paper-2/40 dark:border-line-dark dark:bg-ink-900/30">
        <div className="container-narrow py-8 sm:py-10">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex min-w-0 items-center gap-4">
              <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-line bg-surface text-lg font-bold text-fg-accent shadow-sm dark:border-line-dark dark:bg-ink-850">
                {avatarUrl ? <img src={avatarUrl} alt="Profile avatar" className="h-full w-full object-cover" referrerPolicy="no-referrer" /> : accountInitial}
              </div>
              <div className="min-w-0">
                <span className="eyebrow text-fg-accent">Account &amp; Profile</span>
                <h1 className="mt-1 truncate font-display text-2xl font-bold tracking-[-0.02em] text-ink dark:text-paper">{profile?.display_name || 'Your account'}</h1>
                <p className="mt-1 truncate text-sm text-ink-soft dark:text-paper/60">{user.email}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => navigate('billing')} className={primaryButton}><CreditCard className="h-4 w-4" /> Plan &amp; billing</button>
              <button type="button" onClick={async () => { await signOut(); navigate('home'); }} className={secondaryButton}><LogOut className="h-4 w-4" /> Sign out</button>
            </div>
          </div>
        </div>
      </header>

      <div className="container-narrow grid gap-6 py-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
        <aside className="h-fit rounded-2xl border border-line bg-surface p-3 dark:border-line-dark dark:bg-ink-850 lg:sticky lg:top-24">
          <p className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-mute dark:text-paper/40">Account settings</p>
          <nav className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1" aria-label="Account sections">
            <a href="#profile" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-paper-2 hover:text-fg-accent dark:text-paper/60 dark:hover:bg-ink-800"><User className="h-4 w-4" />Personal information<ChevronRight className="ml-auto hidden h-3.5 w-3.5 lg:block" /></a>
            <a href="#email" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-paper-2 hover:text-fg-accent dark:text-paper/60 dark:hover:bg-ink-800"><Mail className="h-4 w-4" />Email address<ChevronRight className="ml-auto hidden h-3.5 w-3.5 lg:block" /></a>
            <a href="#security" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-paper-2 hover:text-fg-accent dark:text-paper/60 dark:hover:bg-ink-800"><ShieldCheck className="h-4 w-4" />Sign-in &amp; security<ChevronRight className="ml-auto hidden h-3.5 w-3.5 lg:block" /></a>
            <button type="button" onClick={() => navigate('billing')} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-ink-soft transition-colors hover:bg-paper-2 hover:text-fg-accent dark:text-paper/60 dark:hover:bg-ink-800"><CreditCard className="h-4 w-4" />Plan &amp; entitlements<ChevronRight className="ml-auto hidden h-3.5 w-3.5 lg:block" /></button>
            <a href="#privacy" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-paper-2 hover:text-fg-accent dark:text-paper/60 dark:hover:bg-ink-800"><ShieldAlert className="h-4 w-4" />Privacy &amp; data<ChevronRight className="ml-auto hidden h-3.5 w-3.5 lg:block" /></a>
          </nav>
          <div className="mt-3 rounded-xl bg-paper-2/70 p-3 dark:bg-ink-900/70">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink dark:text-paper"><ShieldCheck className="h-4 w-4 text-fg-positive" />Secure account</div>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-soft dark:text-paper/50">Your session and subscription are managed through your TypoDocs account.</p>
          </div>
        </aside>

        <div className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-accent/20 bg-accent-soft/40 p-4 dark:border-accent/20 dark:bg-accent/5">
            <div className="flex items-start gap-3"><div className="rounded-xl bg-surface p-2 text-fg-accent dark:bg-ink-850"><CreditCard className="h-5 w-5" /></div><div><h2 className="text-sm font-bold text-ink dark:text-paper">Plan &amp; entitlements</h2><p className="mt-1 text-xs text-ink-soft dark:text-paper/60">View your current plan, active features, subscription status and payment history.</p></div></div>
            <button type="button" onClick={() => navigate('billing')} className={secondaryButton}>Manage plan <ArrowRight className="h-4 w-4" /></button>
          </div>
        <Section id="profile" title="Personal information" description="Your display name is shown only inside your account.">
          <form onSubmit={saveProfile} className="space-y-3">
            <FeedbackMessage feedback={profileFeedback} />
            <div className="space-y-1.5">
              <label htmlFor="display-name" className={labelClass}>Display name</label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute dark:text-paper/40" />
                <input
                  id="display-name"
                  type="text"
                  maxLength={80}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className={inputClass}
                  placeholder="Your name"
                />
              </div>
            </div>
            <button type="submit" disabled={profileSaving} className={primaryButton}>
              {profileSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Save profile
            </button>
          </form>
        </Section>

        <Section id="email"
          title="Email address"
          description="Changing your email requires confirmation from your current and new addresses."
        >
          <form onSubmit={saveEmail} className="space-y-3">
            <FeedbackMessage feedback={emailFeedback} />
            <div className="space-y-1.5">
              <label htmlFor="new-email" className={labelClass}>New email address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute dark:text-paper/40" />
                <input
                  id="new-email"
                  type="email"
                  autoComplete="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className={inputClass}
                  placeholder="new@example.com"
                  required
                />
              </div>
            </div>
            <button type="submit" disabled={emailSaving} className={primaryButton}>
              {emailSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Send confirmation
            </button>
          </form>
        </Section>

        <Section id="security"
          title="Sign-in & security"
          description="Changing your password signs out other sessions. Use at least 12 characters with upper-case, lower-case letters and a number."
        >
          <form onSubmit={savePassword} className="space-y-3">
            <FeedbackMessage feedback={passwordFeedback} />
            <div className="space-y-1.5">
              <label htmlFor="current-password" className={labelClass}>Current password</label>
              <input
                id="current-password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={inputClass.replace('input-with-icon', '')}
                required
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="new-password" className={labelClass}>New password</label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={inputClass.replace('input-with-icon', '')}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="confirm-new-password" className={labelClass}>Confirm new password</label>
                <input
                  id="confirm-new-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass.replace('input-with-icon', '')}
                  required
                />
              </div>
            </div>
            <button type="submit" disabled={passwordSaving} className={primaryButton}>
              {passwordSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Update password
            </button>
          </form>
        </Section>

        <Section id="privacy"
          title="Privacy & data"
          description="Deletes your profile and account access. An active paid subscription must be cancelled first. Payment and tax records are retained in anonymized form where required by law."
        >
          {!deleteOpen ? (
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="btn-danger"
            >
              <ShieldAlert className="h-4 w-4" /> Delete my account
            </button>
          ) : (
            <form onSubmit={confirmDelete} className="space-y-3">
              <FeedbackMessage feedback={deleteFeedback} />
              <p className="form-message-error">
                This cannot be undone. Type DELETE and enter your password. If a subscription is
                still active, cancellation is attempted first; deletion is refused if it cannot be
                verified.
              </p>
              <div className="space-y-1.5">
                <label htmlFor="delete-confirm" className={labelClass}>Type DELETE</label>
                <input
                  id="delete-confirm"
                  type="text"
                  value={deleteConfirm}
                  onChange={(e) => setDeleteConfirm(e.target.value)}
                  className={inputClass.replace('input-with-icon', '')}
                  autoComplete="off"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="delete-password" className={labelClass}>Current password</label>
                <input
                  id="delete-password"
                  type="password"
                  autoComplete="current-password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  className={inputClass.replace('input-with-icon', '')}
                  required
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={deleting}
                  className="btn-danger"
                >
                  {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Permanently delete
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteOpen(false);
                    setDeleteConfirm('');
                    setDeletePassword('');
                    setDeleteFeedback(null);
                  }}
                  className={secondaryButton}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </Section>

        <p className="text-center text-[11px] leading-relaxed text-ink-mute dark:text-paper/45">
          Billing and data deletion details are shown in your account settings. {PRODUCT_NAME} does not store document contents on the server.
        </p>
        </div>
      </div>
    </div>
  );
};