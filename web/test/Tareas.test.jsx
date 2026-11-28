import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Tareas from '../src/pages/Tareas.jsx';

beforeEach(() => {
  globalThis.fetch = vi.fn(() =>
    Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve([]),
    })
  );
});

describe('TaskFlow Web - Tareas', () => {
  it('renderiza el encabezado y formulario de tareas', async () => {
    render(
      <MemoryRouter>
        <Tareas />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: 'Tareas' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Nueva tarea...')).toBeInTheDocument();
    expect(await screen.findByText(/0 tareas · 0 pendientes/)).toBeInTheDocument();
  });
});
