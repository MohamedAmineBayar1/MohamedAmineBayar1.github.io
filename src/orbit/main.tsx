import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './orbit.css';
import OrbitApp from './OrbitApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <OrbitApp />
  </StrictMode>,
);
