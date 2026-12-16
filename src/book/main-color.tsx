import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import './book.css';
import BookApp from './BookApp';

createRoot(document.getElementById('root')!).render(<StrictMode><BookApp variant="color" /></StrictMode>);

