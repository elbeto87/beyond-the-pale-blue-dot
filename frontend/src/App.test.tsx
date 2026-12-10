import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLayoutEffect, type ReactNode } from 'react';
import { expect, it, vi } from 'vitest';
import { App } from './App';

vi.mock('@react-three/fiber', () => ({
  Canvas: () => {
    useLayoutEffect(() => {
      throw new Error('Error creating WebGL context.');
    }, []);
    return null;
  },
}));

vi.mock('@react-three/drei', () => ({
  OrbitControls: () => null,
  Stars: () => null,
}));

vi.mock('./features/viewer/scene/Scene', async () => {
  const { Canvas } = await vi.importMock<{ Canvas: () => ReactNode }>('@react-three/fiber');
  return { default: Canvas };
});

it('keeps both trackers usable when their 3D scenes cannot initialize WebGL', async () => {
  const user = userEvent.setup();
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  const planet = { name: 'Kepler-22 b', host_name: 'Kepler-22', discovery_year: 2011 };
  vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(
    JSON.stringify(url.includes('/exoplanet/search?') ? [planet] : []),
  )));

  try {
    render(<App />);
    await waitFor(() => expect(errors.mock.calls.flat().join(' ')).toContain('Error creating WebGL context.'));
    expect(screen.getByRole('textbox', { name: 'Search an asteroid' })).toBeVisible();

    await user.click(screen.getByRole('tab', { name: 'EXOPLANETS' }));
    await user.type(screen.getByRole('textbox', { name: 'Search an exoplanet' }), 'Kepler');
    await user.click(await screen.findByRole('button', { name: 'Kepler-22 b 2011' }));

    expect(await screen.findByText('3D view unavailable.')).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Kepler-22 b' })).toBeVisible();

    await user.click(screen.getByRole('tab', { name: 'ASTEROIDS' }));
    expect(screen.getByRole('textbox', { name: 'Search an asteroid' })).toBeVisible();
  } finally {
    errors.mockRestore();
    vi.unstubAllGlobals();
  }
});
