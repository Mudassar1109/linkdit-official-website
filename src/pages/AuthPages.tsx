import React, { useState } from 'react';
import { PageId } from '../types';
import { useAuth } from '../lib/auth/AuthProvider';
import {
  ArrowRight,
  CreditCard,
  Eye,
  EyeOff,
  ShieldCheck,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';

interface AuthPageProps {
  navigate: (page: PageId) => void;
}

const inputClass =
  'w-full input-base input-focus input-with-icon auth-input';

const labelClass = 'auth-label';

const GoogleIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

const AuthShell: React.FC<{
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}> = ({ eyebrow, title, subtitle, children, footer }) => (
  <div className="auth-layout">
    <div className="auth-frame">
      <aside className="auth-aside" aria-label="About your TypoDocs account">
        <div className="auth-aside-content">
          <img src="/images/software/optimized/icon-96.webp" width="52" height="52" alt="" className="auth-aside-logo" />
          <h2>Your writing.<br />Your account.</h2>
          <p>Manage your TypoDocs subscription in one place, while keeping your documents on your own device.</p>
          <div className="auth-benefits">
            <div className="auth-benefit">
              <span className="auth-benefit-icon"><CreditCard aria-hidden="true" size={20} /></span>
              <div><strong>Subscription & billing</strong><span>Manage your Pro plan and account details.</span></div>
            </div>
            <div className="auth-benefit">
              <span className="auth-benefit-icon"><ShieldCheck aria-hidden="true" size={20} /></span>
              <div><strong>Local-first by design</strong><span>Your desktop documents stay on your computer.</span></div>
            </div>
          </div>
        </div>
        <div className="auth-aside-bottom">
          <p>Only here to write? No account is needed for the Free plan.</p>
          <a href="/download">Download TypoDocs <ArrowRight size={16} aria-hidden="true" /></a>
        </div>
      </aside>
      <section className="auth-form-panel" aria-labelledby="auth-title">
        <div className="auth-form-inner">
          <div className="auth-form-intro">
            <span className="auth-eyebrow">{eyebrow}</span>
            <h1 id="auth-title">{title}</h1>
            <p>{subtitle}</p>
          </div>
          {children}
          {footer && <div className="auth-switch">{footer}</div>}
        </div>
      </section>
    </div>
    <p className="auth-mobile-note">The Free plan needs no account. <a href="/download">Download TypoDocs</a></p>
  </div>
);

const NotConfiguredNotice: React.FC = () => (
  <div className="callout-warning mb-4">
    Account services are unavailable on this deployment. You can still download and use the Free plan; please try signing in later.
  </div>
);

const FormMessage: React.FC<{ tone: 'error' | 'success' | 'info'; children: React.ReactNode }> = ({
  tone,
  children,
}) => {
  if (tone === 'error') return <div role="alert" className="form-message-error">{children}</div>;
  if (tone === 'success') return <div role="status" className="form-message-success">{children}</div>;
  return <div role="status" className="form-message-info">{children}</div>;
};

const Spinner: React.FC = () => <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />;

function GoogleSignIn({ disabled, pending, onClick, label }: {
  disabled: boolean; pending: boolean; onClick: () => void; label: string;
}) {
  return (
    <>
      <button type="button" disabled={disabled} onClick={onClick} className="auth-google">
        {pending ? <Spinner /> : <GoogleIcon />}
        {pending ? 'Connecting to Google…' : label}
      </button>
      <div className="auth-divider"><span>or use email</span></div>
    </>
  );
}

function PasswordInput({ id, value, onChange, autoComplete, describedBy }: {
  id: string; value: string; onChange: (value: string) => void;
  autoComplete: 'current-password' | 'new-password'; describedBy?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="auth-password-wrap">
      <Lock aria-hidden="true" className="auth-field-icon" size={18} />
      <input id={id} type={visible ? 'text' : 'password'} autoComplete={autoComplete} value={value}
        onChange={(event) => onChange(event.target.value)} className={inputClass + ' auth-password'}
        aria-describedby={describedBy} required />
      <button type="button" className="auth-password-toggle" onClick={() => setVisible(!visible)}
        aria-label={visible ? 'Hide password' : 'Show password'} aria-controls={id}>
        {visible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
      </button>
    </div>
  );
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export const SignInPage: React.FC<AuthPageProps> = ({ navigate }) => {
  const { configured, initializing, user, signIn, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [oauthSubmitting, setOauthSubmitting] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!isEmail(email)) return setError('Enter a valid email address.');
    if (!password) return setError('Enter your password.');
    setSubmitting(true);
    const result = await signIn(email, password);
    setSubmitting(false);
    if (result.error) return setError(result.error);
    navigate('account');
  };

  const handleGoogle = async () => {
    setError(null);
    setOauthSubmitting(true);
    const result = await signInWithGoogle();
    setOauthSubmitting(false);
    if (result.error) setError(result.error);
  };

  if (!configured) {
    return (
      <AuthShell eyebrow="Account" title="Sign in" subtitle="Access your TypoDocs subscription and billing.">
        <NotConfiguredNotice />
      </AuthShell>
    );
  }

  if (initializing) {
    return (
      <AuthShell eyebrow="Account" title="Welcome back" subtitle="Checking your account session…">
        <div role="status" className="flex items-center gap-2 text-sm"><Spinner /> Loading account…</div>
      </AuthShell>
    );
  }

  if (user) {
    return (
      <AuthShell eyebrow="Account" title="You are signed in" subtitle="Manage your profile, plan and billing.">
        <div className="space-y-3">
          <button type="button" onClick={() => navigate('account')} className="btn-primary w-full">
            Open account <ArrowRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => navigate('billing')} className="btn-secondary w-full">
            Billing & subscription
          </button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Account"
      title="Welcome back"
      subtitle="Sign in to manage your TypoDocs account and subscription."
      footer={
        <>
          New to TypoDocs?{' '}
          <button type="button" onClick={() => navigate('sign-up')} className="auth-link">
            Create an account
          </button>
        </>
      }
    >
      <div className="space-y-4">
        {error && <FormMessage tone="error">{error}</FormMessage>}
        <GoogleSignIn disabled={submitting || oauthSubmitting} pending={oauthSubmitting} onClick={handleGoogle} label="Continue with Google" />
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="signin-email" className={labelClass}>Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute dark:text-paper/40" />
              <input
                id="signin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="you@example.com"
                required
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="signin-password" className={labelClass}>Password</label>
              <button
                type="button"
                onClick={() => navigate('forgot-password')}
                className="auth-link text-sm"
              >
                Forgot password?
              </button>
            </div>
            <PasswordInput id="signin-password" value={password} onChange={setPassword} autoComplete="current-password" />
          </div>
          <button type="submit" disabled={submitting || oauthSubmitting} className="auth-submit">
            {submitting ? <Spinner /> : null}
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </AuthShell>
  );
};

export const SignUpPage: React.FC<AuthPageProps> = ({ navigate }) => {
  const { configured, signUp, signInWithGoogle } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [oauthSubmitting, setOauthSubmitting] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!isEmail(email)) return setError('Enter a valid email address.');
    if (password.length < 12) return setError('Use at least 12 characters for your password.');
    if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      return setError('Use upper-case and lower-case letters and at least one number.');
    }
    if (password !== confirm) return setError('The passwords do not match.');
    setSubmitting(true);
    const result = await signUp(email, password, displayName);
    setSubmitting(false);
    if (result.error) return setError(result.error);
    if (result.needsEmailConfirmation) {
      setSent(true);
    } else {
      navigate('account');
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setOauthSubmitting(true);
    const result = await signInWithGoogle();
    setOauthSubmitting(false);
    if (result.error) setError(result.error);
  };

  if (!configured) {
    return (
      <AuthShell eyebrow="Account" title="Create an account" subtitle="An account is required for Pro.">
        <NotConfiguredNotice />
      </AuthShell>
    );
  }

  if (sent) {
    return (
      <AuthShell
        eyebrow="Check your email"
        title="Verify your email"
        subtitle={`We sent a verification link to ${email}. Open it to finish creating your account.`}
      >
        <div className="space-y-3">
          <FormMessage tone="info">
            The link expires. If it does not arrive, check spam or resend it from the verification
            page.
          </FormMessage>
          <button type="button" onClick={() => navigate('verify-email')} className="btn-primary btn-lg w-full">
            Verification help <ArrowRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => navigate('sign-in')} className="btn-secondary w-full">
            Back to sign in
          </button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Account"
      title="Create your account"
      subtitle="Get access to your TypoDocs account and Pro subscription settings."
      footer={
        <>
          Already have an account?{' '}
          <button type="button" onClick={() => navigate('sign-in')} className="auth-link">
            Sign in
          </button>
        </>
      }
    >
      <div className="space-y-4">
        {error && <FormMessage tone="error">{error}</FormMessage>}
        <GoogleSignIn disabled={submitting || oauthSubmitting} pending={oauthSubmitting} onClick={handleGoogle} label="Sign up with Google" />
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="signup-name" className={labelClass}>Display name (optional)</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute dark:text-paper/40" />
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                maxLength={80}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className={inputClass}
                placeholder="Your name"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="signup-email" className={labelClass}>Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute dark:text-paper/40" />
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="you@example.com"
                required
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="signup-password" className={labelClass}>Password</label>
            <PasswordInput id="signup-password" value={password} onChange={setPassword} autoComplete="new-password" describedBy="signup-password-hint" />
            <p id="signup-password-hint" className="auth-hint">
              At least 12 characters with upper-case, lower-case letters and a number.
            </p>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="signup-confirm" className={labelClass}>Confirm password</label>
            <PasswordInput id="signup-confirm" value={confirm} onChange={setConfirm} autoComplete="new-password" />
          </div>
          <button type="submit" disabled={submitting || oauthSubmitting} className="auth-submit">
            {submitting ? <Spinner /> : null}
            {submitting ? 'Creating account…' : 'Create account with email'}
          </button>
        </form>
      </div>
    </AuthShell>
  );
};

export const ForgotPasswordPage: React.FC<AuthPageProps> = ({ navigate }) => {
  const { configured, requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!isEmail(email)) return setError('Enter a valid email address.');
    setSubmitting(true);
    const result = await requestPasswordReset(email);
    setSubmitting(false);
    if (result.error) return setError(result.error);
    setSent(true);
  };

  if (!configured) {
    return (
      <AuthShell eyebrow="Account" title="Reset password" subtitle="Request a secure reset link.">
        <NotConfiguredNotice />
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Account"
      title="Reset password"
      subtitle="If an account exists for that address, we will send a secure reset link."
      footer={
        <button type="button" onClick={() => navigate('sign-in')} className="auth-link">
          Back to sign in
        </button>
      }
    >
      {sent ? (
        <FormMessage tone="success">
          If an account exists for {email}, a reset link is on its way. Check your inbox and spam
          folder. For privacy, we do not reveal whether an address is registered.
        </FormMessage>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          {error && <FormMessage tone="error">{error}</FormMessage>}
          <div className="space-y-1.5">
            <label htmlFor="forgot-email" className={labelClass}>Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute dark:text-paper/40" />
              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="you@example.com"
                required
              />
            </div>
          </div>
          <button type="submit" disabled={submitting} className="auth-submit">
            {submitting ? <Spinner /> : null}
            {submitting ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}
    </AuthShell>
  );
};

export const ResetPasswordPage: React.FC<AuthPageProps> = ({ navigate }) => {
  const { configured, initializing, user, recoverySession, updatePassword, signOut } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (password.length < 12) return setError('Use at least 12 characters.');
    if (password !== confirm) return setError('The passwords do not match.');
    setSubmitting(true);
    const result = await updatePassword(password);
    setSubmitting(false);
    if (result.error) return setError(result.error);
    setDone(true);
  };

  if (!configured) {
    return (
      <AuthShell eyebrow="Account" title="Set a new password" subtitle="Complete your password reset.">
        <NotConfiguredNotice />
      </AuthShell>
    );
  }

  if (initializing) {
    return (
      <AuthShell eyebrow="Account" title="Set a new password" subtitle="Checking your reset link…">
        <div className="flex items-center gap-2 text-sm text-ink-soft dark:text-paper/65">
          <Spinner /> Verifying link…
        </div>
      </AuthShell>
    );
  }

  if (done) {
    return (
      <AuthShell eyebrow="Account" title="Password updated" subtitle="Sign in again with your new password.">
        <button
          type="button"
          onClick={async () => {
            await signOut();
            navigate('sign-in');
          }}
          className="btn-primary btn-lg w-full"
        >
          Continue to sign in <ArrowRight className="h-4 w-4" />
        </button>
      </AuthShell>
    );
  }

  if (!user || !recoverySession) {
    return (
      <AuthShell eyebrow="Account" title="Reset link expired" subtitle="This link is invalid or has expired.">
        <div className="space-y-3">
          <FormMessage tone="error">
            Request a new reset link. For your security, reset links can only be used once.
          </FormMessage>
          <button type="button" onClick={() => navigate('forgot-password')} className="btn-primary btn-lg w-full">
            Request a new link
          </button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell eyebrow="Account" title="Set a new password" subtitle="Choose a strong password for your account.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <FormMessage tone="error">{error}</FormMessage>}
        <div className="space-y-1.5">
          <label htmlFor="reset-password" className={labelClass}>New password</label>
          <PasswordInput id="reset-password" value={password} onChange={setPassword} autoComplete="new-password" describedBy="reset-password-hint" />
          <p id="reset-password-hint" className="auth-hint">At least 12 characters.</p>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="reset-confirm" className={labelClass}>Confirm new password</label>
          <PasswordInput id="reset-confirm" value={confirm} onChange={setConfirm} autoComplete="new-password" />
        </div>
        <button type="submit" disabled={submitting} className="auth-submit">
          {submitting ? <Spinner /> : null}
          {submitting ? 'Updating…' : 'Update password'}
        </button>
      </form>
    </AuthShell>
  );
};

export const VerifyEmailPage: React.FC<AuthPageProps> = ({ navigate }) => {
  const { configured, initializing, user, resendVerification } = useAuth();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    if (!isEmail(email)) return setError('Enter the email address you signed up with.');
    setSubmitting(true);
    const result = await resendVerification(email);
    setSubmitting(false);
    if (result.error) return setError(result.error);
    setMessage('If the account is pending verification, a new email has been sent.');
  };

  const verified = Boolean(user?.email_confirmed_at);

  return (
    <AuthShell
      eyebrow="Account"
      title={verified ? 'Email verified' : 'Verify your email'}
      subtitle={
        verified
          ? 'Your email address is confirmed. You can now sign in and manage billing.'
          : 'Email verification is required before you can sign in.'
      }
      footer={
        <button type="button" onClick={() => navigate('sign-in')} className="auth-link">
          Back to sign in
        </button>
      }
    >
      {!configured ? (
        <NotConfiguredNotice />
      ) : initializing ? (
        <div className="flex items-center gap-2 text-sm text-ink-soft dark:text-paper/65">
          <Spinner /> Checking verification status…
        </div>
      ) : verified ? (
        <div className="space-y-3">
          <FormMessage tone="success">Verification complete.</FormMessage>
          <button type="button" onClick={() => navigate('account')} className="btn-primary btn-lg w-full">
            Open account <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <FormMessage tone="info">
            Open the verification link in your email. If it expired, request another one below.
          </FormMessage>
          {error && <FormMessage tone="error">{error}</FormMessage>}
          {message && <FormMessage tone="success">{message}</FormMessage>}
          <div className="space-y-1.5">
            <label htmlFor="verify-email" className={labelClass}>Email</label>
            <input
              id="verify-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass.replace('input-with-icon', '')}
              placeholder="you@example.com"
              required
            />
          </div>
          <button type="submit" disabled={submitting} className="auth-submit">
            {submitting ? <Spinner /> : null}
            {submitting ? 'Sending…' : 'Resend verification email'}
          </button>
        </form>
      )}
    </AuthShell>
  );
};