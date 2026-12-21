import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './play.css';
import PlayApp from './PlayApp';

// The town is drawn on a canvas, so its lettering has to be loaded first (or given up on).
const font = document.fonts.load("800 24px 'Shippori Mincho'", 'A 救急学校図書館治験').catch(() => undefined);
void Promise.race([font, new Promise((done) => setTimeout(done, 1500))]).then(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <PlayApp />
    </StrictMode>,
  ),
);
