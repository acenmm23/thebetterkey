import React from 'react'
import ReactDOM from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import App from './App.jsx'
import './site.css'

const root = document.getElementById('root')
const page = (
  <React.StrictMode>
    <App />
    <Analytics />
  </React.StrictMode>
)

// The published page already holds the markup (see prerender.mjs). People who ask for less motion get a
// different layout, so theirs is drawn fresh; so is the page while developing, where the root is empty.
if (root.firstElementChild && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) ReactDOM.hydrateRoot(root, page)
else ReactDOM.createRoot(root).render(page)
