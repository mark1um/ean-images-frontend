import Link from 'next/link';
import { ChevronDown, ShoppingBag, Store, Truck, Code2 } from 'lucide-react';
import { MIN_ORDER_TOTAL } from '@/lib/config';
import { PRICING_PACKAGES, PRICING_TIERS } from '@/lib/pricing';
import { formatCurrency, formatNumber } from '@/lib/utils';

const unitPrice = PRICING_TIERS[0].pricePerUnit;
const packagesText = PRICING_PACKAGES.map(
  (pkg) => `até ${formatNumber(pkg.size)} imagens por ${formatCurrency(pkg.price)}`
).join(', ');

const steps = [
  {
    title: 'Envie os EANs',
    description:
      'Cole os códigos de barras ou envie uma planilha (.xlsx, .csv ou .txt). Aceita EAN-8, EAN-12, EAN-13 e EAN-14.',
  },
  {
    title: 'Veja o que existe, grátis',
    description:
      'Em segundos você vê quais produtos têm imagem, uma prévia das fotos e o valor exato. Só paga pelo que for encontrado.',
  },
  {
    title: 'Pague por PIX e receba',
    description:
      'Após o PIX, as imagens chegam em um ZIP no seu e-mail em minutos, com cada arquivo nomeado pelo EAN.',
  },
];

const audiences = [
  {
    title: 'Lojas virtuais e marketplaces',
    description: 'Fotos para cadastrar produtos em massa no Mercado Livre, Shopee, Amazon e loja própria.',
    href: '/blog/imagens-de-produtos-mercado-livre-shopee',
    icon: ShoppingBag,
  },
  {
    title: 'Supermercados e delivery',
    description: 'Catálogo com milhares de itens para site, aplicativo de delivery ou WhatsApp.',
    href: '/blog/fotos-de-produtos-para-supermercado-online',
    icon: Store,
  },
  {
    title: 'Distribuidores e equipes de cadastro',
    description: 'Imagens padronizadas por EAN para enviar a clientes, ERPs e integradores.',
    href: '/blog/organizar-skus-marketplaces-ean',
    icon: Truck,
  },
  {
    title: 'Desenvolvedores e sistemas (API)',
    description: 'ERPs, PDVs e integradores buscam foto, nome e descrição pelo EAN via API, a partir de R$ 0,035 por imagem.',
    href: '/api-ean',
    icon: Code2,
  },
];

const faqs = [
  {
    question: 'Como conseguir a imagem de um produto pelo código de barras?',
    answer:
      'Informe o código de barras (EAN) do produto na EAN Images. A consulta mostra na hora se existe imagem para aquele código. Se existir, você paga por PIX e recebe a imagem por e-mail, com o arquivo nomeado pelo EAN.',
  },
  {
    question: 'Quanto custa?',
    answer: `${formatCurrency(unitPrice)} por imagem encontrada, com pedido mínimo de ${formatCurrency(
      MIN_ORDER_TOTAL
    )}. Para volumes maiores existem pacotes: ${packagesText}. A consulta é gratuita e você vê o valor exato antes de pagar.`,
  },
  {
    question: 'Pago pelas imagens que não forem encontradas?',
    answer:
      'Não. O valor considera apenas as imagens encontradas. Os EANs sem imagem aparecem na consulta e você recebe um aviso por e-mail se elas chegarem depois.',
  },
  {
    question: 'Preciso criar conta?',
    answer: 'Não. Basta informar os EANs, um e-mail para a entrega e pagar por PIX.',
  },
  {
    question: 'Tem API para integrar ao meu sistema?',
    answer:
      'Sim. A EAN Images API devolve foto, nome e descrição do produto pelo EAN para ERPs, PDVs, marketplaces e lojas virtuais. A consulta é grátis e a liberação custa a partir de R$ 0,035 por imagem, via PIX. Veja em eanimages.com.br/api-ean.',
  },
  {
    question: 'Em quanto tempo recebo as imagens?',
    answer:
      'Em poucos minutos após a confirmação do PIX. As imagens chegam em um arquivo ZIP no e-mail informado.',
  },
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: { '@type': 'Answer', text: faq.answer },
  })),
};

export function HomeInfoSection() {
  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <section aria-labelledby="como-funciona-home" className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="rotulo">Como funciona</p>
          <h2 id="como-funciona-home" className="mt-2 text-3xl font-bold">
            Imagens de produtos pelo código de barras em 3 passos.
          </h2>
          <Link href="/como-funciona" className="link mt-4 inline-flex min-h-[44px] items-center">
            Ver o passo a passo completo
          </Link>
        </div>
        <ol className="lg:col-span-8">
          {steps.map((step, index) => (
            <li key={step.title} className="relative flex gap-6 pb-8 last:pb-0">
              <span className="num w-12 shrink-0 font-mono text-4xl text-acao">{index + 1}</span>
              <div>
                <h3 className="text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-tinta-2">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="para-quem-home" className="mt-24">
        <p className="rotulo">Para quem é</p>
        <h2 id="para-quem-home" className="mt-2 text-3xl font-bold">
          Feito para quem tem muitos produtos com EAN.
        </h2>
        <ul className="mt-6">
          {audiences.map((item) => (
            <li key={item.title} className="picote">
              <Link href={item.href} className="group grid gap-2 py-4 lg:grid-cols-12 lg:gap-8">
                <h3 className="flex items-center gap-2 font-semibold group-hover:text-acao lg:col-span-5">
                  <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  {item.title}
                </h3>
                <p className="text-sm text-tinta-2 lg:col-span-7">{item.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="faq-home" className="mt-16 max-w-3xl">
        <p className="rotulo">Dúvidas</p>
        <h2 id="faq-home" className="mt-2 text-3xl font-bold">
          Perguntas frequentes.
        </h2>
        <div className="mt-6">
          {faqs.map((faq) => (
            <details key={faq.question} className="picote group">
              <summary className="flex min-h-[56px] items-center justify-between gap-4 font-semibold">
                <h3>{faq.question}</h3>
                <ChevronDown className="h-4 w-4 shrink-0 group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="pb-6 text-tinta-2">{faq.answer}</p>
            </details>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-6">
          {[
            ['/faq', 'Ver todas as perguntas'],
            ['/verificar-codigo-de-barras', 'Verificar código de barras grátis'],
            ['/blog/ean-gtin-codigo-barras-diferencas', 'O que é código EAN e GTIN'],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="link inline-flex min-h-[44px] items-center">
              {label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
