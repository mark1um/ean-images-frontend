import { MIN_ORDER_TOTAL } from '@/lib/config';
import { PRICING_PACKAGES, PRICING_TIERS, estimatePrice } from '@/lib/pricing';
import { formatCurrency, formatNumber } from '@/lib/utils';

const [mainPackage, ...largerPackages] = PRICING_PACKAGES;
const unitPrice = PRICING_TIERS[0].pricePerUnit;
const examples = [10, 100, 500];

const benefits = [
  {
    title: 'Entrega automática',
    description: 'As imagens são enviadas em ZIP para o e-mail cadastrado após a confirmação.',
  },
  {
    title: 'Processo rápido',
    description: 'Você confere a disponibilidade e o preço antes de pagar, em poucos segundos.',
  },
  {
    title: 'Suporte em operação',
    description: 'Fluxo desenhado para facilitar compras pontuais e lotes recorrentes.',
  },
];

// Estrutura dominante: etiqueta de preço (o pacote) + tabela de gôndola (o resto).
// Por quê: a pergunta é "quanto custa para a minha quantidade?", e a resposta é um número.
export function PricingPlansSection() {
  return (
    <section id="pricing" aria-labelledby="precos-home">
      <p className="rotulo">Preços</p>
      <h2 id="precos-home" className="mt-2 text-3xl font-bold">
        Até {formatNumber(mainPackage.size)} imagens por {formatCurrency(mainPackage.price)}.
      </h2>
      <p className="mt-2 text-tinta-2">
        Você só paga pelas imagens encontradas e vê o valor exato antes de pagar.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl bg-acao p-6 text-acao-texto lg:col-span-5">
          <p className="font-semibold">Pacote até {formatNumber(mainPackage.size)} imagens</p>
          <p className="num mt-6 text-5xl font-bold sm:text-6xl">{formatCurrency(mainPackage.price)}</p>
          <p className="mt-6 text-sm">
            Passou de {formatNumber(mainPackage.size)}? Cada imagem extra custa{' '}
            {formatCurrency(mainPackage.extraPricePerUnit)}.
          </p>
        </div>

        <div className="card lg:col-span-7">
          <h3 className="font-semibold">Outras quantidades</h3>
          <dl className="mt-4">
            {examples.map((qty) => (
              <div key={qty} className="picote flex justify-between gap-4 py-2">
                <dt>{formatNumber(qty)} imagens</dt>
                <dd className="num font-semibold">
                  {formatCurrency(Math.max(estimatePrice(qty), MIN_ORDER_TOTAL))}
                </dd>
              </div>
            ))}
            {largerPackages.map((pkg) => (
              <div key={pkg.size} className="picote flex justify-between gap-4 py-2">
                <dt>Pacote até {formatNumber(pkg.size)} imagens</dt>
                <dd className="num font-semibold">{formatCurrency(pkg.price)}</dd>
              </div>
            ))}
          </dl>
          <p className="picote pt-4 text-sm text-tinta-2">
            {formatCurrency(unitPrice)} por imagem, a partir de {formatCurrency(MIN_ORDER_TOTAL)}. O valor nunca
            passa de {formatCurrency(mainPackage.price)} até {formatNumber(mainPackage.size)} imagens.
          </p>
        </div>
      </div>
      <dl className="mt-8">
        {benefits.map((benefit) => (
          <div key={benefit.title} className="picote grid gap-2 py-4 lg:grid-cols-12 lg:gap-8">
            <dt className="font-semibold lg:col-span-5">{benefit.title}</dt>
            <dd className="text-sm text-tinta-2 lg:col-span-7">{benefit.description}</dd>
          </div>
        ))}
      </dl>
      <p className="picote pt-4 text-sm text-tinta-2">
        O valor final aparece no resumo do pedido, com base nas imagens encontradas, antes de você pagar. Se houver
        cupom ativo, o desconto também aparece ali.
      </p>
    </section>
  );
}
