import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://codyteens.edu.eg';

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/pricing',
          '/curriculum',
          '/programming',
          '/programming/lang/*',
          '/login',
          '/signup',
          '/privacy',
          '/terms',
        ],
        disallow: [
          '/admin',
          '/admin/*',
          '/dashboard',
          '/dashboard/*',
          '/progress',
          '/progress/*',
          '/settings',
          '/settings/*',
          '/curriculum/lesson/*',
          '/curriculum/quiz/*',
          '/curriculum/exam/*',
          '/curriculum/cumulative/*',
          '/programming/topic/*',
          '/programming/quiz/*',
          '/programming/cumulative/*',
          '/api/*',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
