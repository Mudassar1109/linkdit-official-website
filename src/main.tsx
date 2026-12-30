import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import './index.css';

// Supabase can fall back to the project Site URL (/) if an OAuth redirect
// is rewritten or the provider returns to the root. Recover only callbacks
// explicitly initiated by the admin sign-in screen; never hijack customer auth.
const ADMIN_OAUTH_MARKER = 'typodocs-admin-oauth-pending';
const callbackUrl = new URL(window.location.href);
let pendingAdminOAuth = false;
try { pendingAdminOAuth = sessionStorage.getItem(ADMIN_OAUTH_MARKER) === '1'; } catch { /* storage unavailable */ }
if (
  callbackUrl.searchParams.has('code') &&
  pendingAdminOAuth &&
  !callbackUrl.pathname.startsWith('/admin')
) {
  window.history.replaceState(
    window.history.state,
    '',
    `/admin${callbackUrl.search}${callbackUrl.hash}`,
  );
}

// Import the app only after callback recovery so the customer Supabase client
// cannot consume an admin PKCE code before the isolated admin client loads.
import('./App.tsx').then(({ default: App }) => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}).catch(() => {
  const root = document.getElementById('root');
  if (root) {
    const message = document.createElement('p');
    message.setAttribute('role', 'alert');
    message.textContent = 'TypoDocs could not load. Please refresh the page and try again.';
    root.replaceChildren(message);
  }
});
