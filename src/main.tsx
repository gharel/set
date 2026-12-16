import '@fontsource-variable/inter';
import './index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { suivreTheme } from '@/lib/theme';
import { demarrerMaj } from './app/maj';
import { App } from './app/App';

suivreTheme();
if (import.meta.env.PROD) demarrerMaj({ url: `${import.meta.env.BASE_URL}sw.js` });
createRoot(document.getElementById('racine')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
