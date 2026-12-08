import type { Metadata, Viewport } from 'next';
import { Archivo, IBM_Plex_Mono } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import Analytics from './Analytics';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { MIN_ORDER_TOTAL, SUPPORT_CONFIG } from '@/lib/config';
import { PRICING_PACKAGES, PRICING_TIERS } from '@/lib/pricing';
import { absoluteUrl, siteDescription, siteName, siteUrl } from '@/lib/site';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], variable: '--font-archivo' });
// Fonte só de rótulos: sem preload, para não disputar banda com o título (LCP)
const plexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-plex-mono', preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} | Banco de Imagens de Produtos por EAN`,
    template: `%s | ${siteName}`,
  },
  description:
    'Busque e baixe imagens de produtos pelo código EAN ou GTIN. Plataforma para e-commerce, marketplace e catálogos digitais, com consulta em lote e entrega por e-mail.',
  keywords: [
    'banco de imagens EAN',
    'imagens de produtos EAN',
    'baixar imagens pelo EAN',
    'buscar imagem por código de barras',
    'GTIN imagens de produtos',
    'imagens para marketplace',
    'cadastro de produtos e-commerce',
    'catálogo digital',
  ],
  authors: [{ name: siteName }],
  creator: siteName,
  publisher: siteName,
  alternates: {
    canonical: siteUrl,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    url: siteUrl,
    title: `${siteName} | Banco de Imagens de Produtos por EAN`,
    description: siteDescription,
    siteName,
    locale: 'pt_BR',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${siteName} | Banco de Imagens de Produtos por EAN`,
    description: 'Busque imagens de produtos pelo código EAN. Consulta grátis, PIX e entrega por e-mail, sem cadastro.',
  },
  formatDetection: {
    telephone: false,
    email: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: siteName,
    url: siteUrl,
    logo: absoluteUrl('/assets/logo-escura.jpg'),
    description: siteDescription,
    email: SUPPORT_CONFIG.email,
    areaServed: 'BR',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: SUPPORT_CONFIG.email,
      telephone: SUPPORT_CONFIG.phone.number,
      availableLanguage: 'Portuguese',
    },
  };

  const webSiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name: siteName,
    alternateName: ['EAN Images Brasil', 'eanimages.com.br'],
    url: siteUrl,
    inLanguage: 'pt-BR',
    publisher: { '@id': `${siteUrl}/#organization` },
  };

  const unitPrice = PRICING_TIERS[0].pricePerUnit;
  const brl = (value: number) => `R$ ${value.toFixed(2).replace('.', ',')}`;
  const priceOffer = (name: string, price: number, description: string) => ({
    '@type': 'Offer',
    name,
    price: price.toFixed(2),
    priceCurrency: 'BRL',
    description,
    availability: 'https://schema.org/InStock',
  });

  const webApplicationSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: siteName,
    url: siteUrl,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    inLanguage: 'pt-BR',
    description:
      'Busca e download de imagens de produtos pelo código EAN ou GTIN para e-commerce, marketplace e catálogos digitais. Consulta grátis da disponibilidade, pagamento por PIX e entrega em ZIP por e-mail.',
    provider: { '@id': `${siteUrl}/#organization` },
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'BRL',
      lowPrice: unitPrice.toFixed(2),
      highPrice: Math.max(...PRICING_PACKAGES.map((p) => p.price)).toFixed(2),
      offerCount: PRICING_PACKAGES.length + 1,
      offers: [
        priceOffer(
          'Imagem avulsa',
          unitPrice,
          `${brl(unitPrice)} por imagem encontrada, pedido mínimo de ${brl(MIN_ORDER_TOTAL)}.`
        ),
        ...PRICING_PACKAGES.map((p) =>
          priceOffer(
            `Pacote ${p.size.toLocaleString('pt-BR')} imagens`,
            p.price,
            `Até ${p.size.toLocaleString('pt-BR')} imagens por ${brl(p.price)}.`
          )
        ),
      ],
    },
  };

  return (
    <html lang="pt-BR" data-theme="dark" suppressHydrationWarning>
      <head>
        {/* Antes da pintura: aplica o tema salvo e evita piscar o escuro para quem escolheu o claro */}
        <script
          dangerouslySetInnerHTML={{
            __html: "try{if(localStorage.getItem('tema')==='claro')document.documentElement.dataset.theme='light'}catch(e){}",
          }}
        />
        <link rel="icon" href="/assets/favicon.ico" sizes="32x32" />
        <link rel="apple-touch-icon" href="/assets/logo-escura.jpg" />
        <link rel="help" type="text/plain" href="/llms.txt" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webApplicationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteSchema) }}
        />
        <Analytics />
      </head>
      <body className={`${archivo.variable} ${plexMono.variable} font-sans`}>
        <Header />
        <main className="pt-16">{children}</main>
        <Footer />

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'var(--superficie)',
              color: 'var(--tinta)',
              border: '1px solid var(--linha-forte)',
            },
          }}
        />
      </body>
    </html>
  );
}
