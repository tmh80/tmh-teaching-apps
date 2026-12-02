import { createRoot } from 'react-dom/client';
import { jsx as _jsx } from 'react/jsx-runtime';
import App from './App.jsx';

const root = document.getElementById('root');
if (root) createRoot(root).render(_jsx(App, {}));
