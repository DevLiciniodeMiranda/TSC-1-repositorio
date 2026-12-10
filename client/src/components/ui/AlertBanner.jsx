import { Button } from './Button';

export function AlertBanner({
  tipo = 'error',
  titulo,
  mensagem,
  detalhes = [],
  onRetry,
  onClose
}) {
  if (!mensagem) return null;

  return (
    <div className={`nl-alert nl-alert--${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      <div className="nl-alert__body">
        {titulo && <strong className="nl-alert__title">{titulo}</strong>}
        <p className="nl-alert__message">{mensagem}</p>
        {detalhes.length > 0 && (
          <ul className="nl-alert__details">
            {detalhes.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        )}
      </div>
      <div className="nl-alert__actions">
        {onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Tentar novamente
          </Button>
        )}
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Fechar aviso">
            Fechar
          </Button>
        )}
      </div>
    </div>
  );
}
