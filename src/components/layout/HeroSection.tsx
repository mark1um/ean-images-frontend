interface HeroSectionProps {
  compact?: boolean;
}

/** Texto de abertura. O formulário entra ao lado (desktop) ou logo abaixo (celular). */
export function HeroSection({ compact = false }: HeroSectionProps) {
  if (compact) {
    return (
      <h1 className="text-lg font-bold text-tinta-2">
        Baixe Imagens de Produtos pelo Código EAN Instantaneamente
      </h1>
    );
  }

  return (
    <div>
      <p className="rotulo hidden sm:block">Banco de imagens de produtos por EAN</p>
      <h1 className="text-2xl font-bold sm:mt-4 sm:text-3xl lg:text-5xl">
        Baixe Imagens de Produtos pelo Código EAN Instantaneamente<span className="text-acao">.</span>
      </h1>
      <p className="mt-2 text-sm text-tinta-2 sm:mt-4 sm:text-base lg:text-lg">
        Veja quais imagens temos antes de pagar. Sem criar conta, sem contrato.
      </p>
      <p className="mt-4 hidden text-sm text-tinta-2 lg:block">
        Para marketplaces, e-commerces e empresas com muitos produtos: pague por PIX e receba o ZIP no seu
        e-mail em poucos minutos.
      </p>
    </div>
  );
}
