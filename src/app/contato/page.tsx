import type { Metadata } from 'next';
import { Mail, MessageCircle, Phone } from 'lucide-react';
import { SUPPORT_CONFIG } from '@/lib/config';

import { defaultOgImage, siteUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Contato: suporte e vendas de imagens de produtos por EAN',
  description:
    'Entre em contato com a EAN Images para suporte, dúvidas comerciais ou ajuda com imagens de produtos por EAN.',
  alternates: { canonical: `${siteUrl}/contato` },
  openGraph: {
    images: [defaultOgImage],
    type: 'website',
    url: `${siteUrl}/contato`,
    title: 'Contato: suporte e vendas de imagens de produtos por EAN',
    description: 'Fale com a EAN Images sobre suporte, dúvidas comerciais e pedidos.',
  },
};

const contactOptions = [
  {
    title: 'E-mail',
    description: 'Para suporte, dúvidas comerciais e acompanhamento de pedidos.',
    value: SUPPORT_CONFIG.email,
    href: `mailto:${SUPPORT_CONFIG.email}`,
    icon: Mail,
  },
  {
    title: 'WhatsApp',
    description: 'Canal direto para dúvidas rápidas durante o horário comercial.',
    value: SUPPORT_CONFIG.whatsapp.display,
    href: SUPPORT_CONFIG.whatsapp.url,
    icon: MessageCircle,
  },
  {
    title: 'Telefone',
    description: 'Use este canal se preferir atendimento por ligação.',
    value: SUPPORT_CONFIG.phone.display,
    href: SUPPORT_CONFIG.phone.tel,
    icon: Phone,
  },
];

export default function ContatoPage() {
  return (
    <div className="min-h-screen bg-fundo">
      <section className="relative overflow-hidden py-16 md:py-20 border-b border-linha">

        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-tinta mb-4">
            Fale com a EAN Images
          </h1>
          <p className="text-base md:text-lg text-tinta-2 max-w-2xl mx-auto">
            Precisa de suporte, tem uma dúvida comercial ou quer acompanhar um pedido? Use um dos canais abaixo.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 py-16 md:py-20">
        <div className="grid md:grid-cols-3 gap-6">
          {contactOptions.map((option) => {
            const Icon = option.icon;

            return (
              <a
                key={option.title}
                href={option.href}
                className="bg-superficie rounded-2xl p-6 border border-linha-forte hover:border-acao transition-colors"
              >
                <Icon className="w-8 h-8 text-acao mb-4" />
                <h2 className="text-xl font-bold text-tinta mb-2">{option.title}</h2>
                <p className="text-tinta-2 mb-4">{option.description}</p>
                <span className="text-acao font-semibold">{option.value}</span>
              </a>
            );
          })}
        </div>

        <div className="mt-12 bg-superficie rounded-2xl p-6 md:p-8 border border-linha-forte">
          <h2 className="text-2xl font-bold text-tinta mb-4">Antes de entrar em contato</h2>
          <div className="grid md:grid-cols-2 gap-6 text-tinta-2">
            <div>
              <h3 className="font-semibold text-tinta mb-2">Se for sobre um pedido</h3>
              <p>Informe o e-mail usado no checkout e, se possível, o identificador do pedido.</p>
            </div>
            <div>
              <h3 className="font-semibold text-tinta mb-2">Se for sobre imagens</h3>
              <p>Envie os códigos EAN envolvidos e descreva o que você esperava encontrar.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
