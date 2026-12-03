import React from 'react';
import ReactDOM from 'react-dom/client';
import { ShareApp } from '@/share/ShareApp';
import '@/index.css';

// Entrada del link externo de Social (/s/<token>/). Los datos del link los
// deja la página en window.__SHARE_DATA__ / __REPORT_EMBED__ antes de este
// script (scripts/share/build_share_pages.mjs).
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ShareApp />
  </React.StrictMode>,
);
