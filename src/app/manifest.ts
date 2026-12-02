import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'CodyTeens — منصة الحاسب الآلي للمرحلة الثانوية',
    short_name: 'CodyTeens',
    description:
      'منصة تعليمية متكاملة لمنهج الحاسب وتكنولوجيا المعلومات للصفين الأول والثاني الثانوي',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF6EF',
    theme_color: '#0E5E4E',
    dir: 'rtl',
    lang: 'ar',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
