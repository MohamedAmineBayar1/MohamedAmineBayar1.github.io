import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './simple.css';
import SimpleApp from './SimpleApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SimpleApp />
  </StrictMode>,
);
