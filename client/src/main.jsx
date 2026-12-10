import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { NextLevelProvider } from './context/NextLevelContext';
import App from './App';
import './styles/global.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <NextLevelProvider>
      <App />
    </NextLevelProvider>
  </StrictMode>
);
