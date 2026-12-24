import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Off & On Again',
    short_name: 'Off & On',
    description: 'An IT help desk simulator',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#ffd9c4',
    theme_color: '#ffd9c4',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
