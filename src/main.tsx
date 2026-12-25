import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../themes/base.css';
import '../themes/apparatus.css';
import '../themes/carnival/theme.css';
import '../themes/star-atlas/theme.css';
import '../themes/letter/theme.css';
import '../themes/machine/theme.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
