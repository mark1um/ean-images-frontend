'use client';

import { useState, useCallback, useEffect } from 'react';
import { useDropzone, type FileRejection } from 'react-dropzone';
import toast from 'react-hot-toast';
import { Upload, FileText, X, ChevronRight, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EanInputFormProps {
  onSubmit: (data: { text?: string; file?: File; couponCode?: string }) => void;
  isLoading: boolean;
}

export function EanInputForm({ onSubmit, isLoading }: EanInputFormProps) {
  const [inputMode, setInputMode] = useState<'text' | 'file'>('text');
  const [eanText, setEanText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [couponCode, setCouponCode] = useState('');
  const [showCoupon, setShowCoupon] = useState(false);

  // Links como /?ean=789...,789... (ex.: vindos do verificador de código de barras) já preenchem a busca.
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('ean');
    if (fromUrl) setEanText(fromUrl.split(',').map((ean) => ean.trim()).filter(Boolean).join('\n'));
  }, []);

  const onDrop = useCallback((acceptedFiles: File[], rejections: FileRejection[]) => {
    if (acceptedFiles[0]) {
      setSelectedFile(acceptedFiles[0]);
      return;
    }

    const code = rejections[0]?.errors[0]?.code;
    if (code === 'file-too-large') {
      toast.error('Arquivo muito grande. Máximo permitido: 5MB');
    } else if (code) {
      toast.error('Formato não suportado. Use .xlsx, .csv ou .txt');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt'],
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
    disabled: isLoading,
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (inputMode === 'file' && selectedFile) {
      onSubmit({ file: selectedFile, couponCode: couponCode || undefined });
    } else if (inputMode === 'text' && eanText.trim()) {
      onSubmit({ text: eanText.trim(), couponCode: couponCode || undefined });
    }
  }

  const isValid =
    (inputMode === 'text' && eanText.trim().length > 0) ||
    (inputMode === 'file' && selectedFile !== null);

  return (
    <form onSubmit={handleSubmit}>
      {/* Etiqueta de gôndola: as barras no topo, o campo e a ação na mesma peça */}
      <div className="card">
        <div className="barras hidden sm:block" aria-hidden="true" />
        <div className="mb-2 flex border-b border-linha-forte sm:mt-4">
          {([
            ['text', 'Colar EANs', FileText],
            ['file', 'Enviar planilha', Upload],
          ] as const).map(([mode, label, Icon]) => (
            <button
              key={mode}
              type="button"
              aria-pressed={inputMode === mode}
              onClick={() => setInputMode(mode)}
              className={cn(
                '-mb-px flex min-h-[48px] flex-1 items-center justify-center gap-2 border-b-2 px-2 text-sm font-semibold',
                inputMode === mode ? 'border-acao text-acao' : 'border-transparent text-tinta-2 hover:text-tinta'
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        {/* Modo texto */}
        {inputMode === 'text' && (
          <div className="space-y-3">
            <label htmlFor="eans" className="block text-sm font-medium text-tinta-2">
              Cole seus EANs abaixo
              <span className="ml-2 hidden font-normal text-tinta-3 sm:inline">
                (um por linha ou separados por vírgula ou ponto-e-vírgula)
              </span>
            </label>
            <textarea
              id="eans"
              value={eanText}
              onChange={(e) => setEanText(e.target.value)}
              placeholder={'7891234567890\n7891234567891\n7891234567892'}
              rows={5}
              disabled={isLoading}
              className="input-field block min-h-[11rem] resize-y py-3 font-mono leading-relaxed sm:min-h-[14rem]"
            />
          </div>
        )}

        {/* Modo arquivo */}
        {inputMode === 'file' && (
          <div className="space-y-3">
            <label htmlFor="eans" className="block text-sm font-medium text-tinta-2">
              Faça upload do seu arquivo
            </label>

            {!selectedFile ? (
              <div
                {...getRootProps()}
                className={cn(
                  'flex min-h-[11rem] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition-colors duration-200 sm:min-h-[14rem]',
                  isDragActive
                    ? 'border-acao bg-acao-suave'
                    : 'border-linha-forte hover:border-linha-forte hover:bg-rebaixo'
                )}
              >
                <input {...getInputProps()} />
                <Upload className="mb-3 h-10 w-10 text-tinta-3" />
                <p className="text-tinta-2 font-medium">
                  {isDragActive ? 'Solte o arquivo aqui' : 'Arraste ou clique para selecionar'}
                </p>
                <p className="text-tinta-3 text-sm mt-1">
                  .xlsx, .csv ou .txt — máximo 5MB e 10.000 EANs
                </p>
              </div>
            ) : (
              <div className="flex min-h-[11rem] items-center gap-3 rounded-lg border border-linha-forte bg-rebaixo p-4 sm:min-h-[14rem]">
                <FileText className="w-8 h-8 text-acao flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-tinta font-medium truncate">{selectedFile.name}</p>
                  <p className="text-tinta-3 text-sm">
                    {(selectedFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  aria-label="Remover arquivo"
                  className="flex h-11 w-11 shrink-0 items-center justify-center text-tinta-3 hover:text-tinta hover:bg-rebaixo rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Cupom de desconto 
        <div className="mt-4">
          {!showCoupon ? (
            <button
              type="button"
              onClick={() => setShowCoupon(true)}
              className="flex items-center gap-1.5 text-sm text-tinta-3 hover:text-acao transition-colors"
            >
              <Tag className="w-3.5 h-3.5" />
              Tenho um cupom de desconto
            </button>
          ) : (
            <div className="flex gap-2">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="CÓDIGO DO CUPOM"
                className="input-field flex-1 text-sm uppercase tracking-widest"
                maxLength={50}
              />
              <button
                type="button"
                onClick={() => { setShowCoupon(false); setCouponCode(''); }}
                className="p-3 text-tinta-3 hover:text-tinta hover:bg-rebaixo rounded-xl transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
        */}

      
      <button
        type="submit"
        disabled={!isValid || isLoading}
        className="btn-primary mt-4 w-full px-2 sm:text-lg"
      >
        {isLoading ? (
          <>
            <span className="w-5 h-5 border-2 border-linha-forte border-t-transparent rounded-full animate-spin" />
            Analisando...
          </>
        ) : (
          <>
            Verificar disponibilidade
            <ChevronRight className="w-5 h-5" />
          </>
        )}
      </button>

        <p className="mt-4 text-sm text-tinta-3">
          {inputMode === 'text'
            ? 'Aceita EAN-8, EAN-12, EAN-13 e EAN-14. Duplicados são removidos.'
            : 'Lemos a primeira aba. Outras colunas (nome, preço) são ignoradas.'}
        </p>
      </div>
    </form>
  );
}
