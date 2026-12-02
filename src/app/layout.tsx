import type { Metadata } from 'next';
import { Alexandria, IBM_Plex_Sans_Arabic, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { RootProviders } from '@/shell/providers';

const fontTitle = Alexandria({
  subsets: ['arabic'],
  weight: ['600', '700', '800'],
  variable: '--font-title',
  display: 'swap',
  preload: true,
});

const fontBody = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
  preload: true,
});

const fontMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-mono',
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://codyteens.edu.eg'),
  title: {
    default: 'منصة المتفوق | CodyTeens للثانوية العامة',
    template: '%s | CodyTeens',
  },
  description:
    'منصة تعليمية متكاملة لطلاب الصفين الأول والثاني الثانوي — شرح نواتج التعلم، محاكي كتابة الكود العملي، وبنك أسئلة مطابق لامتحانات التابلت.',
  alternates: {
    canonical: './',
  },
  openGraph: {
    title: 'منصة المتفوق | CodyTeens للثانوية العامة',
    description:
      'شرح معتمد لنواتج التعلم، محاكي الأكواد، وبنك أسئلة مطابق لامتحانات التابلت لطلاب أولى وثانية ثانوي.',
    url: 'https://codyteens.edu.eg',
    siteName: 'CodyTeens',
    locale: 'ar_EG',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'منصة المتفوق | CodyTeens للثانوية العامة',
    description:
      'شرح معتمد لنواتج التعلم وبنك أسئلة مطابق لامتحانات التابلت لطلاب أولى وثانية ثانوي.',
  },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${fontTitle.variable} ${fontBody.variable} ${fontMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(location.hash.startsWith('#/')){history.replaceState(null,'',location.hash.slice(1));}var t=localStorage.getItem('egypt_edu_theme');var d=t==='dark'||(!t&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=d?'dark':'light';}catch(e){}`,
          }}
        />
      </head>
      <body className="bg-bg text-ink min-h-screen antialiased selection:bg-primary-soft selection:text-primary relative overflow-x-clip">
        <RootProviders>
          <div className="relative z-10 flex flex-col min-h-screen">{children}</div>
        </RootProviders>
      </body>
    </html>
  );
}
