export function LoadingState({ mensagem = 'Carregando dados do Reino...', compacto = false }) {
  return (
    <div
      className={`nl-loading ${compacto ? 'nl-loading--compacto' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="nl-spinner" aria-hidden="true" />
      <p>{mensagem}</p>
    </div>
  );
}
