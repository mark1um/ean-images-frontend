'use client';

import { useState } from 'react';
import { ArrowLeft, Eye, Lock, Mail, User } from 'lucide-react';
import type { AnalyzeStats } from '@/types';

interface LeadCaptureFormProps {
  stats: AnalyzeStats;
  onSubmit: (data: { email: string; name?: string }) => void;
  onBack: () => void;
  isLoading: boolean;
}

export function LeadCaptureForm({ onSubmit, onBack, isLoading }: LeadCaptureFormProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [emailError, setEmailError] = useState('');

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
    <form onSubmit={handleSubmit} className="card space-y-5">
      <div>
        <p className="rotulo flex items-center gap-2">
          <Eye className="h-4 w-4" aria-hidden="true" />
          Resultado pronto
        </p>
        <h2 className="mt-2 text-2xl font-bold">Falta pouco! Digite seu e-mail para ver o resultado.</h2>
      </div>

      <div>
        <label htmlFor="lead-email" className="mb-1.5 block text-sm font-medium text-tinta-2">
          E-mail <span className="text-erro">*</span>
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tinta-3" />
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
        {emailError && <p className="mt-1 text-sm text-erro">{emailError}</p>}
      </div>

      <div>
        <label htmlFor="lead-nome" className="mb-1.5 block text-sm font-medium text-tinta-2">
          Nome <span className="font-normal text-tinta-3">(opcional)</span>
        </label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tinta-3" />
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

      <div className="flex items-start gap-2 rounded-xl bg-rebaixo p-3 text-sm text-tinta-3">
        <Lock className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-ok" />
        <span>Usamos seu e-mail só para enviar o resultado e informações desta consulta. Sem spam, e você pode sair quando quiser.</span>
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row pt-1">
        <button type="button" onClick={onBack} disabled={isLoading} className="btn-secondary">
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </button>
        <button type="submit" disabled={!email || !!emailError || isLoading} className="btn-primary flex-1 py-4">
          {isLoading ? (
            <>
              <span className="h-5 w-5 rounded-full border-2 border-linha-forte border-t-transparent animate-spin" />
              Liberando...
            </>
          ) : (
            <>
              <Eye className="h-5 w-5" />
              Ver resultado
            </>
          )}
        </button>
      </div>
    </form>
  );
}
