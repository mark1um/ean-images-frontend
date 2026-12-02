'use client';

import { useState } from 'react';
import { ArrowLeft, QrCode, Lock, Mail, User } from 'lucide-react';
import { formatCurrency, formatNumber } from '@/lib/utils';
import { MIN_ORDER_TOTAL } from '@/lib/config';
import type { PricingResult } from '@/types';

interface CheckoutFormProps {
  pricing: PricingResult;
  onSubmit: (data: { email: string; name?: string }) => void;
  onBack: () => void;
  isLoading: boolean;
  initialEmail?: string;
  initialName?: string;
}

export function CheckoutForm({ pricing, onSubmit, onBack, isLoading, initialEmail = '', initialName = '' }: CheckoutFormProps) {
  const [email, setEmail] = useState(initialEmail);
  const [name, setName] = useState(initialName);
  const [emailError, setEmailError] = useState('');
  const minimumOrderTotal = MIN_ORDER_TOTAL;
  const displayTotal = pricing.quantity > 0 ? Math.max(pricing.total, minimumOrderTotal) : pricing.total;
  const minimumOrderAdjustment = Math.max(0, displayTotal - pricing.total);

  function validateEmail(value: string): boolean {
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    setEmailError(valid ? '' : 'Informe um e-mail válido');
    return valid;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateEmail(email)) return;
    onSubmit({ email: email.trim(), name: name.trim() || undefined });
  }

  return (
    <div className="space-y-4">
      <div className="cupom">
        <h2 className="text-lg font-bold text-tinta mb-4">Finalizar pedido.</h2>

        <div className="flex justify-between items-center gap-4 picote pt-4">
          <div>
            <p className="text-tinta-2 font-medium">{formatNumber(pricing.quantity)} imagens</p>
            <p className="text-tinta-3 text-sm">
              {pricing.package
                ? pricing.quantity > pricing.package.size
                  ? `Pacote ${formatNumber(pricing.package.size)} + ${formatNumber(pricing.quantity - pricing.package.size)} imagens extras`
                  : `Pacote até ${formatNumber(pricing.package.size)} imagens`
                : 'Entrega em ZIP no seu e-mail'}
            </p>
          </div>
          <div className="text-right">
            {pricing.discount > 0 && (
              <p className="text-tinta-3 text-sm line-through">
                {formatCurrency(pricing.subtotal)}
              </p>
            )}
            <p className="text-2xl font-bold text-ok">
              {formatCurrency(displayTotal)}
            </p>
            {minimumOrderAdjustment > 0 && (
              <p className="text-tinta-3 text-sm">
                Pedido mínimo: {formatCurrency(minimumOrderTotal)}
              </p>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <h3 className="font-semibold text-tinta flex items-center gap-2">
          <Mail className="w-4 h-4 text-acao" />
          Para onde enviamos as imagens?
        </h3>

        <div>
          <label htmlFor="lead-email" className="block text-sm font-medium text-tinta-2 mb-1.5">
            E-mail <span className="text-erro">*</span>
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tinta-3" />
            <input
              type="email"
            id="lead-email"
            autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) validateEmail(e.target.value);
              }}
              onBlur={(e) => validateEmail(e.target.value)}
              placeholder="seu@email.com"
              required
              disabled={isLoading}
              className="input-field pl-10"
            />
          </div>
          {emailError && <p className="text-erro text-sm mt-1">{emailError}</p>}
          <p className="text-tinta-3 text-sm mt-1">
            O link de download será enviado para este e-mail.
          </p>
        </div>

        <div>
          <label htmlFor="lead-nome" className="block text-sm font-medium text-tinta-2 mb-1.5">
            Nome <span className="text-tinta-3 font-normal">(opcional)</span>
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tinta-3" />
            <input
              type="text"
            id="lead-nome"
            autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
              disabled={isLoading}
              maxLength={100}
              className="input-field pl-10"
            />
          </div>
        </div>

        <div className="flex items-start gap-2 p-3 bg-rebaixo rounded-xl text-sm text-tinta-3">
          <Lock className="w-3.5 h-3.5 text-ok flex-shrink-0 mt-0.5" />
          <span>
            Pagamento seguro via PIX (QR Code). A liberação do pedido ocorre
            automaticamente após confirmação do pagamento.
          </span>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row pt-2">
          <button type="button" onClick={onBack} disabled={isLoading} className="btn-secondary">
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </button>

          <button
            type="submit"
            disabled={!email || !!emailError || isLoading}
            className="btn-primary flex-1 py-4"
          >
            {isLoading ? (
              <>
                <span className="w-5 h-5 border-2 border-linha-forte border-t-transparent rounded-full animate-spin" />
                Gerando QR...
              </>
            ) : (
              <>
                <QrCode className="w-5 h-5" />
                Gerar PIX {formatCurrency(displayTotal)}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
