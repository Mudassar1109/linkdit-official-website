import React from 'react';

/**
 * TypoDocs Admin Console
 *
 * The previous admin implementation has been intentionally removed.
 * This isolated entry point preserves the /admin URL while the new console
 * is rebuilt from a clean foundation. No production data or auth records
 * are modified by this frontend reset.
 */
export default function AdminApp() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <section className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">TypoDocs</div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Admin Console</h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          The previous admin interface has been cleared. A new administration
          workspace will be built here from a clean foundation.
        </p>
      </section>
    </main>
  );
}
