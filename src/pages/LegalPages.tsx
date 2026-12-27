import React, { useState } from 'react';
import { PageId } from '../types';
import { DOMAIN_NAME, PRODUCT_NAME } from '../data/websiteData';
import { CheckCircle } from 'lucide-react';

interface LegalProps {
  initialTab?: PageId;
  navigate: (page: PageId) => void;
}

export const LegalPages: React.FC<LegalProps> = ({ initialTab = 'privacy', navigate }) => {
  const [activeTab, setActiveTab] = useState<PageId>(initialTab);

  const tabs: { id: PageId; label: string }[] = [
    { id: 'privacy', label: 'Privacy Policy' },
    { id: 'terms', label: 'Terms of Service' },
    { id: 'license', label: 'Software License' },
    { id: 'eula', label: 'EULA' },
    { id: 'copyright', label: 'Copyright & Trademarks' },
  ];

  const handleTabChange = (tabId: PageId) => {
    setActiveTab(tabId);
    navigate(tabId);
  };

  return (
    <div className="container-narrow py-12 sm:py-16 font-sans space-y-8">
      {/* Header */}
      <div className="text-center space-y-3">
        <span className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-ink-mute dark:text-paper/55">
          Legal
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-ink dark:text-paper">
          TypoDocs legal documentation
        </h1>
        <p className="text-xs font-mono text-ink-mute dark:text-paper/45">
          Last updated: October 2026 · Official domain: https://{DOMAIN_NAME}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-start gap-1.5 overflow-x-auto pb-2 border-b border-line dark:border-line-dark scrollbar-none sm:justify-center">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            className={`shrink-0 rounded-md px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'bg-ink text-paper dark:bg-paper dark:text-ink'
                : 'text-ink-soft dark:text-paper/60 hover:bg-paper-2 dark:hover:bg-ink-850'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="bg-surface dark:bg-ink-850 border border-line dark:border-line-dark p-6 sm:p-10 space-y-6 text-sm text-ink-soft dark:text-paper/70 leading-relaxed">
        {activeTab === 'privacy' && (
          <div className="space-y-6">
            <div className="border-b border-line dark:border-line-dark pb-4">
              <h2 className="text-2xl font-bold text-ink dark:text-paper">Privacy Policy</h2>
              <p className="text-xs text-ink-mute dark:text-paper/45 mt-1">
                Desktop app: no telemetry. Documents stay on your local device.
              </p>
            </div>

            <div className="p-4 bg-accent-soft dark:bg-accent/10 border border-accent/30 text-fg-accent text-xs space-y-1">
              <span className="font-semibold block flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4" />
                Current architecture — the Free desktop application
              </span>
              <p>
                The current {PRODUCT_NAME} desktop application for Windows operates with{' '}
                <strong>no user logins</strong>, <strong>no cloud synchronization servers</strong>,{' '}
                <strong>no analytics pings</strong>, and <strong>no telemetry logging</strong>. All
                documents and notes created with {PRODUCT_NAME} remain stored on your local computer's
                filesystem. Pro accounts are used only for sign-in, manual payment-request identification,
                and subscription entitlement verification; document contents remain local and are not uploaded.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-semibold text-ink dark:text-paper">1. Data collection & telemetry</h3>
              <p>
                The {PRODUCT_NAME} desktop application does not collect, track, transmit, or monetize any
                personal data, usage metrics, or document contents. Text buffers and workspace
                state are kept in system memory and local disk storage only.
              </p>

              <h3 className="text-base font-semibold text-ink dark:text-paper">2. Network connectivity</h3>
              <p>
                {PRODUCT_NAME} core local editing does not require an active internet connection. Sign-in,
                payment-request identification, and subscription entitlement refresh require internet
                access. The application does not upload document contents and has no remote error reporting.
              </p>

              <h3 className="text-base font-semibold text-ink dark:text-paper">3. Future updates disclaimer</h3>
              <p>
                Optional Pro subscription features are available through manual payment and administrator-verified
                entitlement activation. Sign-in, payment-request identification, and entitlement refresh
                require an internet connection; core local editing remains available offline. These account
                services do not upload document contents.
              </p>

              <h3 className="text-base font-semibold text-ink dark:text-paper">
                4. This website (not the app)
              </h3>
              <p>
                www.typodocs.online is a static website used to present, document, and distribute{' '}
                {PRODUCT_NAME}. Browsing it does not require an account, it has no login, comment, or
                form features, and all requests are served over HTTPS. To understand how visitors use
                the site, it uses Google Analytics 4 web analytics. In aggregate this records page
                views, visited pages, installer downloads, browser and device type, approximate
                country/region, and the traffic source that brought you to the site. This is
                aggregate, privacy-conscious analytics only. In addition to Google Analytics 4,
                the site sends first-party events to its Supabase analytics database: page views,
                selected CTA clicks, and installer-download clicks, together with the page path,
                device category (mobile/tablet/desktop), browser family, operating system, and the
                referring website's hostname. A random identifier is held in sessionStorage for the
                current browser tab/session so activity can be grouped into an anonymous session; it
                is not used as a persistent cross-visit identifier. The first-party analytics table
                does not store visitor email addresses, account IDs, IP addresses, exact location,
                raw browser user-agent strings, query-string values, filenames, passwords, or
                document contents. The website never reads document contents or data stored by the{' '}
                {PRODUCT_NAME} application. When you switch between the site's light and dark themes,
                your choice is kept in your browser's local storage (the "linkdit-theme" key) so the
                preference is remembered on return visits; this data never leaves your browser. To
                render its typefaces, the site loads fonts from Google Fonts, which means your
                browser contacts Google's servers to fetch those font files; this is a standard,
                passive request. The site also shows advertising served by Google AdSense, which may
                use cookies and advertising identifiers to display and manage ads. You can review
                how Google handles analytics and advertising data at{' '}
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-fg-accent hover:underline"
                >
                  policies.google.com/privacy
                </a>
                .
              </p>

              <h3 className="text-base font-semibold text-ink dark:text-paper">
                5. Third-party services
              </h3>
              <p>
                The website uses Google Analytics 4, its first-party Supabase analytics database,
                Google AdSense (advertising), and Google Fonts (typeface delivery). {PRODUCT_NAME}
                desktop documents remain local and the desktop application does not send analytics
                events. Website analytics and advertising are specific to the website and are never
                bundled with or triggered by the desktop application, which remains telemetry-free.
              </p>

              
            </div>
          </div>
        )}

        {activeTab === 'terms' && (
          <div className="space-y-6">
            <div className="border-b border-line dark:border-line-dark pb-4">
              <h2 className="text-2xl font-bold text-ink dark:text-paper">Terms of Service</h2>
              <p className="text-xs text-ink-mute dark:text-paper/45 mt-1">
                Terms governing the use of www.typodocs.online and {PRODUCT_NAME}.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-semibold text-ink dark:text-paper">1. Acceptance of terms</h3>
              <p>
                By using this website, downloading the software, or installing {PRODUCT_NAME} from
                https://{DOMAIN_NAME}, you agree to be bound by these Terms of Service. If you do not
                agree, do not use the website or install or use the software.
              </p>

              <h3 className="text-base font-semibold text-ink dark:text-paper">
                2. Website terms and software license
              </h3>
              <p>
                These Terms of Service govern your use of the www.typodocs.online website itself. The use,
                installation, and redistribution of the {PRODUCT_NAME} desktop software are separately
                governed by the Software License Agreement and the End User License Agreement
                (EULA) on this site. Where those agreements differ from these Terms, the software
                agreements control with respect to the software.
              </p>

              <h3 className="text-base font-semibold text-ink dark:text-paper">3. Permitted use</h3>
              <p>
                You may use this website to read about, download, and learn how to use {PRODUCT_NAME}.
                Subject to the Software License and the EULA, you may also use the Free plan for
                personal, academic, professional, or commercial writing and software development
                activities.
              </p>

              <h3 className="text-base font-semibold text-ink dark:text-paper">4. Plans and pricing</h3>
              <p>
                The {PRODUCT_NAME} Free plan is available at no charge and requires no account. Pro is
                available at $5.99 USD per month or $47.99 USD per year through manual payment.
                Customers must sign in, submit the transaction reference and payment evidence, and wait
                for administrator verification before access is activated. Pro Monthly and Pro Yearly
                include the same features. There is no Lifetime plan.
              </p>

              <h3 className="text-base font-semibold text-ink dark:text-paper">5. User responsibilities</h3>
              <p>
                You agree to use this website and the software lawfully and not to interfere with their
                normal operation, attempt to gain unauthorized access to any part of the website, or
                use them to violate the rights of others. You are responsible for backing up your own
                documents and for any content you create or store.
              </p>

              <h3 className="text-base font-semibold text-ink dark:text-paper">6. Intellectual property</h3>
              <p>
                The content of this website and the {PRODUCT_NAME} software are protected by copyright
                and other intellectual property laws. Nothing in these Terms grants you ownership of
                the website, its content, or the software. Any marks, names, and logos on this site are
                used as described in the Copyright & Trademarks section.
              </p>

              <h3 className="text-base font-semibold text-ink dark:text-paper">7. Limitation of liability</h3>
              <p>
                {PRODUCT_NAME} is provided "AS IS" without warranty of any kind. TypoDocs shall not be
                liable for any data loss, filesystem corruption, or indirect damages resulting from
                software operation. Users are encouraged to keep regular backups of critical documents.
              </p>

              <h3 className="text-base font-semibold text-ink dark:text-paper">8. Changes to these terms</h3>
              <p>
                TypoDocs may revise these Terms of Service from time to time. The "Last updated" date at
                the top of this page indicates when the current version took effect. Continued use of
                the website or the software after changes are posted constitutes acceptance of the
                revised terms.
              </p>

              
            </div>
          </div>
        )}

        {activeTab === 'license' && (
          <div className="space-y-6">
            <div className="border-b border-line dark:border-line-dark pb-4">
              <h2 className="text-2xl font-bold text-ink dark:text-paper">Software License Agreement</h2>
              <p className="text-xs text-ink-mute dark:text-paper/45 mt-1">
                End-user licensing terms for {PRODUCT_NAME}.
              </p>
            </div>

            <div className="space-y-3">
              <p>
                This Software License Agreement applies to the {PRODUCT_NAME} desktop software, and is
                separate from the website Terms of Service, which govern your use of www.typodocs.online.
              </p>
              <p>
                {PRODUCT_NAME} is offered in two tiers. The Free plan is available at no charge, and you may
                install and run it on personal or workstation computers for personal, academic,
                professional, or commercial purposes. Pro is available through manual payment and
                administrator verification. You must sign in and submit payment evidence; Pro access
                is enabled only after the transfer is verified.
              </p>
              <p>
                Pro Monthly and Pro Yearly are subject to the subscription terms presented during the
                payment-request process. Both options include the same features. There is no Lifetime plan.
              </p>

              <h3 className="text-base font-semibold text-ink dark:text-paper">1. Restrictions</h3>
              <p>
                You may not reverse engineer, decompile, or disassemble the compiled binaries of{' '}
                {PRODUCT_NAME}, except to the extent expressly permitted by applicable law. You may
                not repackage or redistribute installer binaries under modified branding without
                prior written consent. You may not bypass or tamper with any future subscription or
                entitlement check. This license does not transfer ownership of the software to you.
              </p>

              <h3 className="text-base font-semibold text-ink dark:text-paper">2. No warranty</h3>
              <p>
                The software is provided "AS IS", without warranty of any kind, express or implied. Your
                use of the software is at your own risk.
              </p>

              
            </div>
          </div>
        )}

        {activeTab === 'eula' && (
          <div className="space-y-6">
            <div className="border-b border-line dark:border-line-dark pb-4">
              <h2 className="text-2xl font-bold text-ink dark:text-paper">End User License Agreement</h2>
              <p className="text-xs text-ink-mute dark:text-paper/45 mt-1">
                Desktop software agreement for Windows installations.
              </p>
            </div>

            <div className="space-y-3">
              <p>
                IMPORTANT — READ CAREFULLY: This End-User License Agreement ("EULA") is a legal
                agreement between you (an individual or entity) and TypoDocs for {PRODUCT_NAME}. By
                downloading, installing, or using the software, you accept the terms of this EULA
                and the Software License Agreement.
              </p>

              <h3 className="text-base font-semibold text-ink dark:text-paper">1. License grant</h3>
              <p>
                Subject to the terms of this EULA, TypoDocs grants you a personal, non-exclusive,
                non-transferable, revocable license to install and use the {PRODUCT_NAME} Free plan on
                any number of personal or workstation computers you own or control, for personal,
                academic, professional, or commercial purposes. This EULA does not grant you ownership
                of the software; title and intellectual property rights remain with TypoDocs.
              </p>

              <h3 className="text-base font-semibold text-ink dark:text-paper">2. Free and Pro plans</h3>
              <p>
                The Free plan is available now at no charge and requires no account. Pro is available at
                $5.99 USD per month or $47.99 USD per year through manual payment. Users must sign in,
                submit the transaction reference and payment evidence, and wait for administrator
                verification before Pro access is activated. Pro Monthly and Pro Yearly include the
                same features. There is no Lifetime plan. Documents remain local; Pro does not include
                cloud storage or document upload.
              </p>

              <h3 className="text-base font-semibold text-ink dark:text-paper">3. Software installation</h3>
              <p>
                You may install {PRODUCT_NAME} using the current Windows Setup (.exe), v0.1.4, or the
                Enterprise MSI (.msi) for v0.1.4, both downloaded from https://{DOMAIN_NAME}/download.
                The v1.0.0 Setup.exe is a legacy build kept for reinstallation. Other package formats
                may be added when they are published.
              </p>

              <h3 className="text-base font-semibold text-ink dark:text-paper">4. Restrictions</h3>
              <p>
                You may not reverse engineer, decompile, or disassemble the software, except to the
                extent expressly permitted by applicable law, and you may not repackage or redistribute
                the installer under modified branding without prior written consent. You may not bypass
                or tamper with any future subscription or entitlement check. You may not use the
                software in any manner that violates applicable law.
              </p>

              <h3 className="text-base font-semibold text-ink dark:text-paper">5. Termination</h3>
              <p>
                Without prejudice to any other rights, TypoDocs may terminate this EULA if you fail to
                comply with its terms. In such event, you must uninstall all copies of the software.
              </p>

              
            </div>
          </div>
        )}

        {activeTab === 'copyright' && (
          <div className="space-y-6">
            <div className="border-b border-line dark:border-line-dark pb-4">
              <h2 className="text-2xl font-bold text-ink dark:text-paper">Copyright & Trademarks</h2>
              <p className="text-xs text-ink-mute dark:text-paper/45 mt-1">
                Intellectual property details for TypoDocs and {PRODUCT_NAME}.
              </p>
            </div>

            <div className="space-y-3">
              <p>© 2026 TypoDocs. All rights reserved.</p>
              <p>
                "TypoDocs", "{PRODUCT_NAME}", and the {PRODUCT_NAME} visual branding identify the
                software and services offered by TypoDocs and are used on this website as its marks.
              </p>
              <p>
                Microsoft and Windows are trademarks of Microsoft Corporation, whose products are
                referenced solely to describe compatibility. This website and {PRODUCT_NAME} are not
                affiliated with, endorsed by, or sponsored by Microsoft. All other trademarks are
                property of their respective owners.
              </p>
              
            </div>
          </div>
        )}
      </div>
    </div>
  );
};