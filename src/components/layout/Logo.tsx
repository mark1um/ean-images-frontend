import Image from 'next/image';

/** Símbolo do logo atual + nome em texto (o PNG tem letras brancas, invisíveis no tema claro). */
export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <Image src="/assets/simbolo.png" alt="" width={56} height={34} priority />
      <span className="text-lg font-bold tracking-tight text-tinta">EAN Images</span>
    </span>
  );
}
