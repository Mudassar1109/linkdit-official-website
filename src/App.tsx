import React, { Suspense, useState, useEffect } from 'react';
import { PageId } from './types';
import { PAGE_META, pageFromPath, isIsolatedPage } from './config';
import { ThemeProvider } from './context/ThemeContext';
import { SEOHead } from './components/SEOHead';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AuthHeader, AuthFooter } from './components/AuthChrome';
import { SearchModal } from './components/SearchModal';

import { HomePage } from './pages/HomePage';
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
const ForgotPasswordPage = React.lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = React.lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.ResetPasswordPage })));
const SignInPage = React.lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.SignInPage })));
const SignUpPage = React.lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.SignUpPage })));
const VerifyEmailPage = React.lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.VerifyEmailPage })));
const AccountPage = React.lazy(() => import('./pages/AccountPage').then((m) => ({ default: m.AccountPage })));
const BillingPage = React.lazy(() => import('./pages/BillingPage').then((m) => ({ default: m.BillingPage })));
import { AuthProvider } from './lib/auth/AuthProvider';
import { trackPageView } from './lib/analytics';


const AdminApp = React.lazy(() => import('./admin/AdminApp'));

function isAdminPath(): boolean {
  // The dedicated admin hostname serves the private console at its root.
  // Keep /admin available on the main website for backwards compatibility.
  return window.location.hostname === 'admin.typodocs.online' || /^\/admin(\/|$)/.test(window.location.pathname);
}

class RouteErrorBoundary extends React.Component<React.PropsWithChildren, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <div role="alert" className="container-narrow py-20">
      <h1 className="text-2xl font-semibold mb-3">This page could not be loaded.</h1>
      <p className="mb-4">Please reload the page to try again.</p>
      <button type="button" className="underline font-medium" onClick={() => window.location.reload()}>Reload page</button>
    </div>;
    return this.props.children;
  }
}

function PublicSite() {
  const [currentPage, setCurrentPage] = useState<PageId>(() => {
    return pageFromPath(window.location.pathname);
  });

  const [selectedScreenshotId, setSelectedScreenshotId] = useState<string | null>(() => new URLSearchParams(window.location.search).get('view'));
  const [selectedDocId, setSelectedDocId] = useState<string | null>(() => new URLSearchParams(window.location.search).get('article'));
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const authPage = ['sign-in', 'sign-up', 'forgot-password', 'reset-password', 'verify-email'].includes(currentPage);

  // Global keyboard shortcut listener for Ctrl + K / Cmd + K
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        if (document.querySelector('[role=dialog][aria-modal=true]') && !searchModalOpen) return;
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [searchModalOpen]);

  // Website analytics: send a page_view on initial load and after every
  // client-side navigation (direct routes and SPA transitions alike).
  useEffect(() => {
    trackPageView();
  }, [currentPage]);

  // Sync route with URL history
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPage(pageFromPath(window.location.pathname));
      setSelectedScreenshotId(new URLSearchParams(window.location.search).get('view'));
      setSelectedDocId(new URLSearchParams(window.location.search).get('article'));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (page: PageId) => {
    const newPath = PAGE_META[page].path;
    // Isolate auth and billing from public-page third-party scripts.
    if (isIsolatedPage(currentPage) !== isIsolatedPage(page)) {
      window.location.assign(newPath);
      return;
    }
    setCurrentPage(page);
    if (page !== 'screenshots') setSelectedScreenshotId(null);
    if (page !== 'docs') setSelectedDocId(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (window.location.pathname !== newPath) {
      window.history.pushState({}, '', newPath);
    }
  };

  const handleOpenScreenshot = (id: string) => {
    if (isIsolatedPage(currentPage)) { window.location.assign(`/screenshots?view=${encodeURIComponent(id)}`); return; }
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

          <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[120] focus:bg-surface focus:text-fg focus:p-3 focus:rounded-lg">Skip to main content</a>

          {/* Sticky Global Navigation Bar */}
          {authPage ? <AuthHeader /> : <Header
            currentPage={currentPage}
            navigate={navigate}
            onOpenSearch={() => setSearchModalOpen(true)}
          />}

          {/* Main Route Content Viewport */}
          <main id="main-content" tabIndex={-1} key={currentPage} className={authPage ? "flex-1 min-w-0 flex flex-col" : "flex-1 min-w-0"}>
            <RouteErrorBoundary><Suspense fallback={<div role="status" className="container-narrow py-20">Loading page…</div>}>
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

            {currentPage === 'docs' && <DocumentationPage navigate={navigate} selectedArticleId={selectedDocId} />}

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
            </Suspense></RouteErrorBoundary>
          </main>

          {/* Global Footer */}
          {authPage ? <AuthFooter /> : <Footer navigate={navigate} currentPage={currentPage} />}

          {/* Search Modal */}
          <SearchModal
            isOpen={searchModalOpen}
            onClose={() => setSearchModalOpen(false)}
            navigate={navigate}
            onSelectScreenshot={(id) => handleOpenScreenshot(id)}
            onSelectDoc={(id) => { if (isIsolatedPage(currentPage)) { window.location.assign(`/docs?article=${encodeURIComponent(id)}`); return; } setSelectedDocId(id); navigate('docs'); }}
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
