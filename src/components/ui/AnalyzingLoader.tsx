export function AnalyzingLoader() {
  return (
    <div className="cupom" role="status">
      <p className="rotulo">Consulta</p>
      <h2 className="mt-2 text-2xl font-bold">Analisando seus EANs.</h2>
      <div className="barras mt-6" aria-hidden="true" />
      <p className="mt-6 flex items-center gap-2 text-tinta-2">
        <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-acao border-t-transparent" />
        Verificando o banco de imagens e calculando o preço.
      </p>
    </div>
  );
}
