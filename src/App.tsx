import React, { Suspense, useState, useEffect } from 'react';
import { PageId } from './types';
import { ThemeProvider } from './context/ThemeContext';
import { SEOHead } from './components/SEOHead';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';

// Route-level lazy loading keeps the initial public bundle small and loads
// page-specific code only when a visitor opens that route.
const HomePage = React.lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const ProductsPage = React.lazy(() => import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage })));
const FeaturesPage = React.lazy(() => import('./pages/FeaturesPage').then((m) => ({ default: m.FeaturesPage })));
const PricingPage = React.lazy(() => import('./pages/PricingPage').then((m) => ({ default: m.PricingPage })));
const DownloadPage = React.lazy(() => import('./pages/DownloadPage').then((m) => ({ default: m.DownloadPage })));
const ScreenshotsPage = React.lazy(() => import('./pages/ScreenshotsPage').then((m) => ({ default: m.ScreenshotsPage })));
const DocumentationPage = React.lazy(() => import('./pages/DocumentationPage').then((m) => ({ default: m.DocumentationPage })));
const SEOResourcePage = React.lazy(() => import('./pages/SEOResourcePage').then((m) => ({ default: m.SEOResourcePage })));
const ChangelogPage = React.lazy(() => import('./pages/ChangelogPage').then((m) => ({ default: m.ChangelogPage })));
const ReleaseNotesPage = React.lazy(() => import('./pages/ReleaseNotesPage').then((m) => ({ default: m.ReleaseNotesPage })));
const SupportPage = React.lazy(() => import('./pages/SupportPage').then((m) => ({ default: m.SupportPage })));
const ContactPage = React.lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const LegalPages = React.lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.LegalPages })));
const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));
const SignInPage = React.lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.SignInPage })));
const SignUpPage = React.lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.SignUpPage })));
const ForgotPasswordPage = React.lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = React.lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.ResetPasswordPage })));
const VerifyEmailPage = React.lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.VerifyEmailPage })));
const AccountPage = React.lazy(() => import('./pages/AccountPage').then((m) => ({ default: m.AccountPage })));
const BillingPage = React.lazy(() => import('./pages/BillingPage').then((m) => ({ default: m.BillingPage })));
import { AuthProvider } from './lib/auth/AuthProvider';
import { trackPageView } from './lib/analytics';

const VALID_PAGES: PageId[] = [
  'home',
  'products',
  'features',
  'pricing',
  'download',
  'screenshots',
  'docs',
  'markdown-editor',
  'markdown-formatting-guide',
  'urdu-writing-guide',
  'changelog',
  'release-notes',
  'support',
  'contact',
  'privacy',
  'terms',
  'license',
  'eula',
  'copyright',
  'account',
  'billing',
  'sign-in',
  'sign-up',
  'forgot-password',
  'reset-password',
  'verify-email',
];

const AdminApp = React.lazy(() => import('./admin/AdminApp'));

function isAdminPath(): boolean {
  // The dedicated admin hostname serves the private console at its root.
  // Keep /admin available on the main website for backwards compatibility.
  return window.location.hostname === 'admin.typodocs.online' || /^\/admin(\/|$)/.test(window.location.pathname);
}

function PublicSite() {
  const [currentPage, setCurrentPage] = useState<PageId>(() => {
    const path = window.location.pathname.replace(/^\//, '') || 'home';
    return VALID_PAGES.includes(path as PageId) ? (path as PageId) : '404';
  });

  const [selectedScreenshotId, setSelectedScreenshotId] = useState<string | null>(null);
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  // Global keyboard shortcut listener for Ctrl + K / Cmd + K
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Website analytics: send a page_view on initial load and after every
  // client-side navigation (direct routes and SPA transitions alike).
  useEffect(() => {
    trackPageView();
  }, [currentPage]);

  // Sync route with URL history
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.replace(/^\//, '') || 'home';
      setCurrentPage(VALID_PAGES.includes(path as PageId) ? (path as PageId) : '404');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (page: PageId) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const newPath = page === 'home' ? '/' : `/${page}`;
    if (window.location.pathname !== newPath) {
      window.history.pushState({}, '', newPath);
    }
  };

  const handleOpenScreenshot = (id: string) => {
    setSelectedScreenshotId(id);
    navigate('screenshots');
  };

  return (
    <ThemeProvider>
      <AuthProvider>
        <div
          id="public-site"
          className="app-bg min-h-screen bg-paper dark:bg-ink-950 text-ink dark:text-paper flex flex-col justify-between font-sans transition-colors duration-200"
        >
          <SEOHead pageId={currentPage} />

          {/* Sticky Global Navigation Bar */}
          <Header
            currentPage={currentPage}
            navigate={navigate}
            onOpenSearch={() => setSearchModalOpen(true)}
          />

          {/* Main Route Content Viewport */}
          <main key={currentPage} className="flex-1 animate-kd-fade-in">
            <Suspense fallback={<div className="container-site flex min-h-[40vh] items-center justify-center text-sm text-ink-mute" aria-live="polite">Loading page…</div>}>
            {currentPage === 'home' && (
              <HomePage navigate={navigate} onOpenScreenshot={handleOpenScreenshot} />
            )}

            {currentPage === 'products' && <ProductsPage navigate={navigate} onOpenScreenshot={handleOpenScreenshot} />}

            {currentPage === 'features' && <FeaturesPage navigate={navigate} />}

            {currentPage === 'pricing' && <PricingPage navigate={navigate} />}

            {currentPage === 'download' && <DownloadPage navigate={navigate} />}

            {currentPage === 'screenshots' && (
              <ScreenshotsPage
                navigate={navigate}
                selectedIdFromQuery={selectedScreenshotId}
              />
            )}

            {currentPage === 'docs' && <DocumentationPage navigate={navigate} />}

            {['markdown-editor', 'markdown-formatting-guide', 'urdu-writing-guide'].includes(currentPage) && (
              <SEOResourcePage pageId={currentPage as 'markdown-editor' | 'markdown-formatting-guide' | 'urdu-writing-guide'} navigate={navigate} />
            )}

            {currentPage === 'changelog' && <ChangelogPage navigate={navigate} />}

            {currentPage === 'release-notes' && <ReleaseNotesPage navigate={navigate} />}

            {currentPage === 'support' && <SupportPage navigate={navigate} />}

            {currentPage === 'contact' && <ContactPage navigate={navigate} />}

            {['privacy', 'terms', 'license', 'eula', 'copyright'].includes(currentPage) && (
              <LegalPages initialTab={currentPage} navigate={navigate} />
            )}

            {currentPage === 'account' && <AccountPage navigate={navigate} />}

            {currentPage === 'billing' && <BillingPage navigate={navigate} />}

            {currentPage === 'sign-in' && <SignInPage navigate={navigate} />}

            {currentPage === 'sign-up' && <SignUpPage navigate={navigate} />}

            {currentPage === 'forgot-password' && <ForgotPasswordPage navigate={navigate} />}

            {currentPage === 'reset-password' && <ResetPasswordPage navigate={navigate} />}

            {currentPage === 'verify-email' && <VerifyEmailPage navigate={navigate} />}

            {currentPage === '404' && (
              <NotFoundPage navigate={navigate} onOpenSearch={() => setSearchModalOpen(true)} />
            )}
            </Suspense>
          </main>

          {/* Global Footer */}
          <Footer navigate={navigate} currentPage={currentPage} />

          {/* Search Modal */}
          <SearchModal
            isOpen={searchModalOpen}
            onClose={() => setSearchModalOpen(false)}
            navigate={navigate}
            onSelectScreenshot={(id) => handleOpenScreenshot(id)}
          />
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}

/**
 * Top-level switch. The public site and the admin console are fully separate:
 * the admin bundle (and the Supabase client) is lazy-loaded and only fetched
 * when a visitor actually lands on /admin, so the public site is unaffected.
 */
export default function App() {
  const [admin, setAdmin] = useState(isAdminPath);

  useEffect(() => {
    const onPop = () => setAdmin(isAdminPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (admin) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-navy-950" aria-hidden="true" />}>
        <AdminApp />
      </Suspense>
    );
  }

  return <PublicSite />;
}
