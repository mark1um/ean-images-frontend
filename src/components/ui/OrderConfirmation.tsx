import { CheckCircle, Mail, Clock, MessageSquare, Phone, Mail as MailIcon } from 'lucide-react';
import Link from 'next/link';
import { SUPPORT_CONFIG, PROCESSING_CONFIG } from '@/lib/config';
import type { OrderStatus } from '@/types';
import { formatCurrency } from '@/lib/utils';

interface OrderConfirmationProps {
  status: OrderStatus;
  orderId: string;
}

export function OrderConfirmation({ status, orderId }: OrderConfirmationProps) {
  return (
    <div className="max-w-2xl w-full mx-auto">
      {/* Confirmação Principal */}
      <div className="card py-10 space-y-6 mb-6">
        {/* Ícone de sucesso */}
        <div className="flex justify-center">
          <div className="w-20 h-20 rounded-full bg-ok-suave border-2 border-ok flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-ok" />
          </div>
        </div>

        {/* Título */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-tinta mb-3">
            Pagamento Confirmado!
          </h1>
          <p className="text-base text-tinta-2">
            Seu pedido foi processado com sucesso. Obrigado por usar EAN Images!
          </p>
        </div>

        {/* Informações do Pedido */}
        <div className="bg-rebaixo rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-tinta-3">ID do Pedido:</span>
            <span className="font-mono text-sm text-acao">{orderId}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-tinta-3">Imagens:</span>
            <span className="font-semibold text-tinta">{status?.totalFound ?? 0} imagens</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-tinta-3">Valor Total:</span>
            <span className="font-semibold text-acao">{formatCurrency(status?.totalPrice ?? 0)}</span>
          </div>
        </div>

        {/* Próximos Passos */}
        <div className="bg-acao-suave border border-acao rounded-xl p-5 space-y-4">
          <div className="flex gap-3">
            <Clock className="w-5 h-5 text-acao flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-tinta mb-1">O que fazer agora?</h3>
              <p className="text-sm text-tinta-2">
                Você <strong>não precisa esperar</strong> nesta página. Sua solicitação está sendo processada automaticamente em background.
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <Mail className="w-5 h-5 text-acao flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-tinta mb-1">Quando receberá o email?</h3>
              <p className="text-sm text-tinta-2">
                Estimamos <strong>{PROCESSING_CONFIG.estimatedTimeMin} a {PROCESSING_CONFIG.estimatedTimeMax} minutos</strong> para gerar e enviar suas imagens. Verifique a caixa de entrada do e-mail informado no checkout.<br/>
                <span className="text-sm text-tinta-3 mt-1 block">Não esqueça de conferir a pasta de spam/lixo eletrônico.</span>
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <MailIcon className="w-5 h-5 text-ok flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-tinta mb-1">Quando receber o email</h3>
              <p className="text-sm text-tinta-2">
                Clique no link de download para acessar seu arquivo ZIP com todas as imagens. 
                O link é válido por <strong>24 horas</strong>.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Botão */}
        <div>
          <Link
            href="/"
            className="block w-full px-6 py-3 bg-acao hover:bg-acao-forte text-acao-texto font-semibold rounded-lg transition-colors text-center"
          >
            Voltar para Home
          </Link>
        </div>
      </div>

      {/* Seção de Suporte */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-tinta">Precisa de Ajuda?</h2>

        <div className="grid md:grid-cols-2 gap-4">
          {/* Email Support */}
          <div className="card p-6 flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-acao-suave flex items-center justify-center flex-shrink-0">
              <MailIcon className="w-5 h-5 text-acao" />
            </div>
            <div>
              <h3 className="font-semibold text-tinta mb-1">Email Support</h3>
              <p className="text-sm text-tinta-3 mb-3">
                Envie suas dúvidas para nossa equipe
              </p>
              <a
                href={`mailto:${SUPPORT_CONFIG.email}`}
                className="flex min-h-[44px] items-center break-all text-acao hover:text-acao text-sm font-medium transition-colors"
              >
                {SUPPORT_CONFIG.email}
              </a>
            </div>
          </div>

          {/* WhatsApp/Phone */}
          <div className="card p-6 flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-ok-suave flex items-center justify-center flex-shrink-0">
              <MessageSquare className="w-5 h-5 text-ok" />
            </div>
            <div>
              <h3 className="font-semibold text-tinta mb-1">Suporte Rápido</h3>
              <p className="text-sm text-tinta-3 mb-3">
                Conecte-se conosco via WhatsApp ou telefone
              </p>
              <div className="space-y-1">
                <a
                  href={SUPPORT_CONFIG.whatsapp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] items-center break-all text-ok hover:text-ok text-sm font-medium transition-colors"
                >
                  WhatsApp: {SUPPORT_CONFIG.whatsapp.display}
                </a>
                <a
                  href={SUPPORT_CONFIG.phone.tel}
                  className="flex min-h-[44px] items-center break-all text-acao hover:text-acao text-sm font-medium transition-colors"
                >
                  Tel: {SUPPORT_CONFIG.phone.display}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ rápido */}
        <div className="card p-6 bg-superficie">
          <h3 className="font-semibold text-tinta mb-4">Dúvidas Comuns</h3>
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-acao font-medium mb-1">Não recebi o email ainda</p>
              <p className="text-tinta-3">
                Aguarde {PROCESSING_CONFIG.estimatedTimeMin}-{PROCESSING_CONFIG.estimatedTimeMax} minutos e verifique a pasta de spam. Se continuar sem receber após {PROCESSING_CONFIG.timeoutMinutes} minutos, contate nosso suporte.
              </p>
            </div>
            <div>
              <p className="text-acao font-medium mb-1">O link de download expirou</p>
              <p className="text-tinta-3">
                Links de download são válidos por 24 horas. Entre em contato conosco em caso de problemas.
              </p>
            </div>
            <div>
              <p className="text-acao font-medium mb-1">Falta alguma imagem</p>
              <p className="text-tinta-3">
                Se nem todas as imagens foram encontradas, verifique a tela de resultado que apareceu após a análise dos EANs.
              </p>
            </div>
          </div>
        </div>
      </div>
      <br />
    </div>
  );
}
