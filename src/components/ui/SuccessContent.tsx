import { CheckCircle, Mail, Clock, Package, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { formatNumber, formatDate } from '@/lib/utils';
import type { OrderStatus } from '@/types';

interface SuccessContentProps {
  status: OrderStatus;
  orderId: string;
}

export function SuccessContent({ status, orderId }: SuccessContentProps) {
  return (
    <div className="max-w-md w-full mx-auto text-center">
      <div className="card py-10 space-y-6">
        {/* Ícone de sucesso */}
        <div className="flex justify-center">
          <div className="w-20 h-20 rounded-full bg-ok-suave border-2 border-ok flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-ok" />
          </div>
        </div>

        {/* Título */}
        <div>
          <h1 className="text-2xl font-bold text-tinta mb-2">
            Imagens enviadas!
          </h1>
          <p className="text-tinta-3">
            Verifique sua caixa de entrada. O e-mail com o link de download foi enviado.
          </p>
        </div>

        {/* Detalhes */}
        <div className="space-y-3 text-left">
          <div className="flex items-center gap-3 p-3 bg-rebaixo rounded-xl">
            <Package className="w-5 h-5 text-acao flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-tinta">
                {formatNumber(status.totalFound)} imagens em ZIP
              </p>
              <p className="text-sm text-tinta-3">Arquivo comprimido pronto para download</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-rebaixo rounded-xl">
            <Mail className="w-5 h-5 text-ok flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-tinta">E-mail enviado</p>
              <p className="text-sm text-tinta-3">
                {status.sentAt ? `Enviado em ${formatDate(status.sentAt)}` : 'Verifique sua caixa de entrada'}
              </p>
            </div>
          </div>

          {status.zipExpiresAt && (
            <div className="flex items-center gap-3 p-3 bg-alerta-suave border border-alerta rounded-xl">
              <Clock className="w-5 h-5 text-alerta flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-alerta">Link com validade</p>
                <p className="text-sm text-alerta">
                  Expira em {formatDate(status.zipExpiresAt)}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Instruções */}
        <div className="text-left p-4 bg-rebaixo rounded-xl">
          <h3 className="text-sm font-semibold text-tinta mb-2">Como usar:</h3>
          <ol className="space-y-1.5 text-sm text-tinta-3 list-decimal list-inside">
            <li>Abra o e-mail que enviamos</li>
            <li>Clique no botão &quot;Baixar Imagens&quot;</li>
            <li>Extraia o arquivo ZIP no seu computador</li>
            <li>As imagens estão nomeadas com o EAN correspondente</li>
          </ol>
        </div>

        {/* Pedido ID */}
        <p className="text-sm text-tinta-3">
          Pedido #{orderId.slice(0, 8).toUpperCase()}
        </p>

        {/* Nova consulta */}
        <Link
          href="/"
          className="btn-secondary w-full justify-center"
        >
          Fazer nova consulta
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
