import './patch-websocket.ts';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { ToastProvider } from './components/Toast.tsx';

// Global console.error interceptor to downgrade Appwrite SDK's internal connection logs
const originalConsoleError = console.error;
console.error = function (...args: any[]) {
  const isIgnorable = args.some(arg => {
    if (typeof arg === 'string') {
      const lower = arg.toLowerCase();
      return lower.includes('realtime got disconnected') ||
             lower.includes('failed to execute') ||
             lower.includes('failed to fetch') ||
             lower.includes('appwrite integration log') ||
             lower.includes('websocket') ||
             lower.includes('connecting state') ||
             lower.includes('userprofile') ||
             lower.includes('appwrite write error') ||
             lower.includes('appwrite write fallback error');
    }
    if (arg && typeof arg === 'object') {
      const str = String(arg.message || arg.stack || '').toLowerCase();
      return str.includes('failed to fetch') ||
             str.includes('userprofile') ||
             str.includes('appwrite');
    }
    return false;
  });

  if (isIgnorable) {
    console.warn('[Handled Connection/Fetch Warn]:', ...args);
    return;
  }
  originalConsoleError.apply(console, args);
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </StrictMode>,
);


