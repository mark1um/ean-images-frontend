'use client';

import { ArrowLeft, Tag, Mail, MessageCircle, ChevronDown, Package } from 'lucide-react';
import { LARGE_BATCH_MIN_EANS, MIN_ORDER_TOTAL, SUPPORT_CONFIG, whatsappLink } from '@/lib/config';
import { trackEvent } from '@/lib/analytics';
import { formatCurrency, formatNumber } from '@/lib/utils';
import type { AnalyzeResponse } from '@/types';

interface ResultCardProps {
  result: AnalyzeResponse;
  onContinue: () => void;
  onReset: () => void;
}

export function ResultCard({ result, onContinue, onReset }: ResultCardProps) {
  const { stats, pricing } = result;
  const hasImages = stats.totalFound > 0;
  const minimumOrderTotal = MIN_ORDER_TOTAL;
  const displayTotal = hasImages ? Math.max(pricing.total, minimumOrderTotal) : pricing.total;
  const minimumOrderAdjustment = Math.max(0, displayTotal - pricing.total);
  const hasNotFoundEans = stats.totalNotFound > 0;
  const coveragePercent =
    stats.totalValid > 0 ? Math.round((stats.totalFound / stats.totalValid) * 100) : 0;
  const foundEans = result.foundEans ?? [];
  const notFoundEans = result.notFoundEans ?? [];

  // Quantas imagens cabem no valor mínimo (ex.: R$ 1,00 / R$ 0,20 = 5)
  const firstTierPrice = pricing.breakdown[0]?.kind !== 'package' ? pricing.breakdown[0]?.pricePerUnit ?? 0 : 0;
  const imagesInMinimum =
    firstTierPrice > 0 ? Math.floor(minimumOrderTotal / firstTierPrice + 1e-9) : 0;
  const extraImagesForFree = Math.max(0, imagesInMinimum - stats.totalFound);

  // Resumo simples: o pacote (e as imagens extras) ou uma linha só com as imagens
  const packageItem = pricing.breakdown.find((item) => item.kind === 'package');
  const extraItem = pricing.breakdown.find((item) => item.kind === 'extra');
  const summaryLines = packageItem
    ? [
        { label: `Pacote até ${formatNumber(pricing.package?.size ?? packageItem.quantity)} imagens`, value: packageItem.subtotal, isPackage: true },
        ...(extraItem && extraItem.quantity > 0
          ? [{ label: `${formatNumber(extraItem.quantity)} imagens extras`, value: extraItem.subtotal, isPackage: false }]
          : []),
      ]
    : [{ label: `${formatNumber(pricing.quantity)} imagens`, value: pricing.subtotal, isPackage: false }];

  const isLargeBatch = stats.totalValid >= LARGE_BATCH_MIN_EANS;
  const whatsappMessage = isLargeBatch
    ? `Olá! Consultei ${stats.totalValid} EANs no site da EAN Images: ${stats.totalFound} têm imagem e ${stats.totalNotFound} ficaram sem. Vocês conseguem um plano para esse lote?`
    : `Olá! Consultei EANs no site da EAN Images e ${stats.totalNotFound} ficaram sem imagem. Vocês conseguem essas imagens?`;

  // Lista limitada: links mailto muito longos não abrem em alguns clientes de e-mail
  const emailEanList = notFoundEans.slice(0, 100);
  const emailBody = [
    whatsappMessage,
    '',
    'EANs sem imagem:',
    ...emailEanList,
    ...(notFoundEans.length > emailEanList.length
      ? [`(+ ${notFoundEans.length - emailEanList.length} outros)`]
      : []),
  ].join('\n');

  function handleWhatsappClick() {
    trackEvent('whatsapp_click', {
      location: 'result',
      large_batch: isLargeBatch,
      total_valid: stats.totalValid,
      total_not_found: stats.totalNotFound,
    });
  }

  return (
    <div>
      <p className="rotulo">Resultado da análise</p>
      <h2 className="num mt-2 text-3xl font-bold lg:text-4xl">
        {formatNumber(stats.totalFound)} de {formatNumber(stats.totalValid)} com imagem.
      </h2>
      <p className="mt-2 text-tinta-2">
        Cobertura de {coveragePercent}%. {formatNumber(stats.totalSubmitted)} enviados,{' '}
        {formatNumber(stats.totalNotFound)} não encontrados
        {stats.duplicatesRemoved > 0 && `, ${formatNumber(stats.duplicatesRemoved)} duplicado(s) removido(s)`}
        {stats.invalidRemoved > 0 && `, ${formatNumber(stats.invalidRemoved)} inválido(s) ignorado(s)`}.
      </p>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-12">
        {/* Cupom primeiro no HTML: no celular, preço e botão vêm antes da lista */}
        <aside className="lg:sticky lg:top-20 lg:order-2 lg:col-span-4">
          {hasImages && (
            <div className="cupom">
              <h3 className="mb-4 text-lg font-bold">Resumo do pedido</h3>
          <div className="space-y-3">
            {summaryLines.map((line) => (
              <div key={line.label} className="flex justify-between gap-3 text-sm">
                <span className="text-tinta-3 flex items-center gap-1.5">
                  {line.isPackage && <Package className="w-3.5 h-3.5 text-acao" />}
                  {line.label}
                </span>
                <span className="text-tinta font-medium text-right">{formatCurrency(line.value)}</span>
              </div>
            ))}

            {pricing.discount > 0 && (
              <div className="flex justify-between text-sm pt-2 border-t border-linha">
                <span className="text-ok flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  Desconto ({pricing.couponApplied})
                </span>
                <span className="text-ok font-medium">
                  − {formatCurrency(pricing.discount)}
                </span>
              </div>
            )}

            {minimumOrderAdjustment > 0 && (
              <div className="flex justify-between text-sm pt-2 border-t border-linha">
                <span className="text-tinta-3">Ajuste para o pedido mínimo</span>
                <span className="text-tinta-2 font-medium">
                  + {formatCurrency(minimumOrderAdjustment)}
                </span>
              </div>
            )}

            <div className="flex justify-between items-center pt-3 border-t border-linha-forte">
              <span className="text-tinta font-bold text-lg">Total</span>
              <span className="num text-3xl font-bold text-tinta">
                {formatCurrency(displayTotal)}
              </span>
            </div>
          </div>

          <p className="text-sm text-tinta-3 mt-3">
            Você receberá {formatNumber(stats.totalFound)} imagens em um arquivo ZIP por e-mail.
          </p>

          {minimumOrderAdjustment > 0 && (
            <div className="mt-4 rounded-xl border border-acao bg-acao-suave p-3 text-sm text-acao">
              O pedido mínimo é {formatCurrency(minimumOrderTotal)} (custo do PIX).
              {extraImagesForFree > 0 && (
                <>
                  {' '}Por esse mesmo valor você leva até <strong>{formatNumber(imagesInMinimum)} imagens</strong>:
                  faça uma nova consulta incluindo mais {formatNumber(extraImagesForFree)} EAN(s) sem pagar nada a mais.
                </>
              )}
            </div>
          )}
              <button type="button" onClick={onContinue} className="btn-primary mt-6 w-full">
                Comprar {formatNumber(stats.totalFound)} {stats.totalFound === 1 ? 'imagem' : 'imagens'}
              </button>
            </div>
          )}
          <button type="button" onClick={onReset} className="btn-secondary mt-4 w-full">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Nova consulta
          </button>
        </aside>

        <div className="space-y-6 lg:order-1 lg:col-span-8">
          {foundEans.length > 0 ? (
            <section className="card">
              <h3 className="text-lg font-bold">EANs encontrados</h3>
              <p className="mt-2 text-sm text-tinta-2">
                As imagens exibidas aqui são apenas previews. Após o pagamento, as imagens originais em alta qualidade
                serão enviadas por e-mail.
              </p>
              <ul className="mt-4 grid max-h-[640px] grid-cols-2 gap-4 overflow-y-auto sm:grid-cols-3 xl:grid-cols-4">
                {foundEans.map((item) => (
                  <li key={item.ean} className="min-w-0">
                    {item.previewUrl ? (
                      <img
                        src={item.previewUrl}
                        alt={`Imagem do produto ${item.ean}`}
                        width={160}
                        height={160}
                        className="aspect-square w-full rounded-lg border border-linha bg-white object-contain p-2"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex aspect-square w-full items-center justify-center rounded-lg bg-rebaixo text-sm text-tinta-2">
                        Sem preview
                      </div>
                    )}
                    <p className="num mt-2 break-all text-center font-mono text-xs">{item.ean}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <section className="card">
              <h3 className="text-lg font-bold">Nenhuma imagem encontrada.</h3>
              <p className="mt-2 text-tinta-2">
                Nenhum dos EANs informados possui imagem disponível no banco. Verifique os códigos e tente novamente.
              </p>
            </section>
          )}

          {hasNotFoundEans && (
            <section className="card">
              <h3 className="mb-2 text-lg font-bold">
              {isLargeBatch
                ? `Lote grande? Buscamos as ${formatNumber(stats.totalNotFound)} imagens que faltam`
                : 'Não encontrou o que precisa?'}
              </h3>
          <p className="text-sm text-tinta-3 mb-4">
            {isLargeBatch
              ? 'Para lotes com mais de 100 EANs montamos um plano personalizado: buscamos as imagens que faltam e fazemos um preço para o lote inteiro. Fale com a gente, a mensagem já vai pronta.'
              : 'Mande uma mensagem no WhatsApp ou por e-mail que tentamos conseguir essas imagens para você.'}
          </p>

          <div className="flex flex-wrap gap-3">
            <a
              href={whatsappLink(whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleWhatsappClick}
              className="btn-secondary inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              Falar no WhatsApp
            </a>
            <a
              href={`mailto:${SUPPORT_CONFIG.email}?subject=${encodeURIComponent('EANs sem imagem')}&body=${encodeURIComponent(emailBody)}`}
              onClick={() => trackEvent('email_click', { location: 'result', large_batch: isLargeBatch })}
              className="btn-secondary inline-flex items-center justify-center gap-2"
            >
              <Mail className="w-4 h-4" />
              Enviar por e-mail
            </a>
          </div>

              {notFoundEans.length > 0 && (
                <details className="picote mt-6">
                  <summary className="flex min-h-[48px] items-center justify-between text-sm font-semibold text-alerta">
                    EANs sem imagem ({formatNumber(notFoundEans.length)})
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  </summary>
                  <ul className="grid max-h-80 gap-2 overflow-y-auto font-mono text-sm sm:grid-cols-2">
                    {notFoundEans.map((ean) => (
                      <li key={ean}>{ean}</li>
                    ))}
                  </ul>
                </details>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
