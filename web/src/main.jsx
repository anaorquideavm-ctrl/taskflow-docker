import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import Tareas from './pages/Tareas.jsx';
import DetalleTarea from './pages/DetalleTarea.jsx';
import { API_URL } from './api.js';
import './styles.css';

function App() {
  const apiConfigurada = Boolean(import.meta.env.VITE_API_URL);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="barra">
          <div className="barra-inner">
            <Link to="/tareas" className="logo" aria-label="TaskFlow inicio">
              <span className="logo-mark" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 11l3 3L22 4" />
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                </svg>
              </span>
              <span className="logo-texto">TaskFlow</span>
              <span className="logo-badge">Cloud &amp; DevOps</span>
            </Link>

            <div className="barra-meta">
              <span className={`api-pill ${apiConfigurada ? 'conectada' : 'fallback'}`}>
                <span className="api-dot" aria-hidden="true" />
                <span className="api-label">API:</span>
                <code className="api-url">{API_URL}</code>
              </span>
            </div>
          </div>
        </header>

        <main className="contenedor">
          <Routes>
            <Route path="/" element={<Navigate to="/tareas" replace />} />
            <Route path="/tareas" element={<Tareas />} />
            <Route path="/tareas/:id" element={<DetalleTarea />} />
            <Route
              path="*"
              element={
                <div className="panel-vacio card-elevada">
                  <h2>Página no encontrada</h2>
                  <p className="muted">La ruta solicitada no existe en este espacio de trabajo.</p>
                  <Link to="/tareas" className="btn-primario btn-link">
                    Volver a mis tareas
                  </Link>
                </div>
              }
            />
          </Routes>
        </main>

        <footer className="pie">
          <div className="pie-inner">
            <span>TaskFlow Full Stack · React, Express &amp; MongoDB</span>
            <span className="pie-sep">•</span>
            <span>Pipeline CI/CD · GHCR · Render · Vercel</span>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
