import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, Clock, Server } from 'lucide-react';

import { defaultOgImage, siteUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: 'Status dos serviços | EAN Images' },
  description:
    'Acompanhe o status dos principais serviços da EAN Images: busca por EAN, pagamentos, entrega por e-mail e API.',
  alternates: { canonical: `${siteUrl}/status` },
  // Página de serviço, sem conteúdo para busca: fora do índice, links seguidos
  robots: { index: false, follow: true },
  openGraph: {
    images: [defaultOgImage],
    type: 'website',
    url: `${siteUrl}/status`,
    title: 'Status dos serviços da EAN Images',
    description: 'Status dos principais serviços da EAN Images.',
  },
};

const services = [
  'Busca de imagens por EAN',
  'Upload de arquivos em lote',
  'Checkout e pagamento PIX',
  'Entrega de arquivos por e-mail',
];

export default function StatusPage() {
  return (
    <div className="min-h-screen bg-fundo">
      <section className="relative overflow-hidden py-16 md:py-20 border-b border-linha">

        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-ok-suave text-ok rounded-full text-sm font-semibold mb-6">
            <CheckCircle2 className="w-4 h-4" />
            Operação normal
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-tinta mb-4">
            Status dos serviços
          </h1>
          <p className="text-base md:text-lg text-tinta-2 max-w-2xl mx-auto">
            Página de status dos principais fluxos da EAN Images. Em caso de instabilidade, atualizaremos este espaço.
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 py-16 md:py-20">
        <div className="bg-superficie rounded-2xl border border-linha-forte overflow-hidden">
          {services.map((service) => (
            <div key={service} className="flex items-center justify-between gap-4 px-6 py-5 border-b border-linha last:border-b-0">
              <div className="flex items-center gap-3">
                <Server className="w-5 h-5 text-acao" />
                <span className="text-tinta font-medium">{service}</span>
              </div>
              <span className="inline-flex items-center gap-2 text-ok text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Normal
              </span>
            </div>
          ))}
        </div>

        <div className="mt-8 grid md:grid-cols-2 gap-6">
          <div className="bg-superficie rounded-2xl p-6 border border-linha-forte">
            <Clock className="w-8 h-8 text-acao mb-4" />
            <h2 className="text-xl font-bold text-tinta mb-2">Atualizações</h2>
            <p className="text-tinta-2">
              Esta página resume o status operacional. Para suporte sobre pedidos específicos, entre em contato com nossa equipe.
            </p>
          </div>
          <div className="bg-superficie rounded-2xl p-6 border border-linha-forte">
            <h2 className="text-xl font-bold text-tinta mb-2">Precisa de ajuda?</h2>
            <p className="text-tinta-2 mb-4">
              Se algum serviço não funcionar como esperado, envie os detalhes para o suporte.
            </p>
            <Link href="/contato" className="inline-block text-acao hover:text-acao font-semibold transition-colors">
              Entrar em contato
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
