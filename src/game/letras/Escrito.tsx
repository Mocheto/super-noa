const TILDES: Readonly<Record<string, string>> = { "\u0300": "grave", "\u0301": "aguda" };

/** Una letra o una palabra en mayúsculas con sus tildes: la letra del juego dibuja «Ó» del tamaño de una minúscula. */
export function Escrito({ texto }: { texto: string }) {
  return <>{[...texto].map((letra, n) => {
    const [base, marca] = letra.normalize("NFD");
    const tilde = TILDES[marca];
    return tilde ? <span key={n} className={`letras-tilde is-${tilde}`}>{base}</span> : letra;
  })}</>;
}
