import type { Metadata } from 'next';
import Link from 'next/link';

import { defaultOgImage, siteUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: 'Sobre a EAN Images | Banco de imagens de produtos por EAN' },
  description:
    'Conheça a EAN Images, plataforma para encontrar imagens de produtos pelo código EAN de forma rápida, simples e segura.',
  alternates: { canonical: `${siteUrl}/sobre-nos` },
  openGraph: {
    images: [defaultOgImage],
    type: 'website',
    url: `${siteUrl}/sobre-nos`,
    title: 'Sobre a EAN Images: banco de imagens de produtos por EAN',
    description: 'Plataforma para encontrar imagens de produtos pelo código EAN.',
  },
};

const values = [
  {
    title: 'Velocidade operacional',
    description:
      'Reduzimos o tempo gasto procurando imagens produto por produto, principalmente em operações com muitos SKUs.',
  },
  {
    title: 'Uso simples',
    description:
      'A plataforma funciona sem cadastro obrigatório: informe os EANs, valide a disponibilidade e siga para o pagamento.',
  },
  {
    title: 'Foco em e-commerce',
    description:
      'Priorizamos imagens úteis para lojas virtuais, marketplaces, catálogos digitais e cadastros de produtos.',
  },
];

export default function SobreNosPage() {
  return (
    <div className="min-h-screen bg-fundo">
      <section className="relative overflow-hidden py-16 md:py-20 border-b border-linha">

        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-tinta mb-4">
            Sobre a EAN Images
          </h1>
          <p className="text-base md:text-lg text-tinta-2 max-w-2xl mx-auto">
            Ajudamos empresas a encontrar imagens de produtos pelo código EAN com menos trabalho manual e mais previsibilidade.
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 py-16 md:py-20">
        <div className="grid md:grid-cols-2 gap-8 items-start">
          <div>
            <h2 className="text-3xl font-bold text-tinta mb-4">Nossa proposta</h2>
            <div className="space-y-4 text-tinta-2 leading-relaxed">
              <p>
                A EAN Images nasceu para resolver um problema recorrente em operações de catálogo:
                encontrar imagens adequadas para produtos identificados por códigos EAN.
              </p>
              <p>
                Em vez de procurar manualmente em várias fontes, você informa um ou vários EANs,
                confere a disponibilidade e recebe os arquivos de forma organizada.
              </p>
            </div>
          </div>

          <div className="bg-superficie rounded-2xl p-6 border border-linha-forte">
            <h3 className="text-xl font-bold text-tinta mb-3">Para quem é</h3>
            <ul className="space-y-3 text-tinta-2">
              <li className="flex gap-3">
                <span className="text-acao">✓</span>
                <span>Lojas virtuais que precisam cadastrar produtos com rapidez.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-acao">✓</span>
                <span>Operações de marketplace com grande volume de SKUs.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-acao">✓</span>
                <span>Equipes de cadastro, marketing e catálogo digital.</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-12">
          {values.map((value) => (
            <div key={value.title} className="bg-superficie rounded-lg p-6 border border-linha-forte">
              <h3 className="text-xl font-bold text-tinta mb-2">{value.title}</h3>
              <p className="text-tinta-2">{value.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-3xl font-bold text-tinta mb-4">Comece buscando por EAN</h2>
          <p className="text-tinta-2 mb-8">
            Teste a disponibilidade antes de comprar. Sem assinatura recorrente.
          </p>
          <Link href="/" className="inline-block px-8 py-3 bg-acao hover:bg-acao-forte text-acao-texto font-semibold rounded-lg transition-colors">
            Buscar imagens agora
          </Link>
        </div>
      </section>
    </div>
  );
}
