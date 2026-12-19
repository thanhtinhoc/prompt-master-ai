import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { applyTheme } from './store/settings';

applyTheme();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// PWA: đăng ký service worker để dùng ngoại tuyến (bỏ qua khi chạy dev)
if (import.meta.env.PROD && 'serviceWorker' in navigator && !('pmDesktop' in window)) {
  import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true })).catch(() => {});
}
