// ============================================================
// index.js — React App Entry Point
// ============================================================
// This is the VERY FIRST file React runs.
// It mounts the <App /> component into the <div id="root">
// in public/index.html.
//
// Think of it as "plugging in" your React app into the HTML page.
// ============================================================

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);