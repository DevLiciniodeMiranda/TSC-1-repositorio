import { Button } from './Button';

export function ConfirmModal({
  aberto,
  titulo = 'Confirmar ação',
  descricao,
  textoConfirmar = 'Confirmar',
  varianteConfirmar = 'danger',
  carregando = false,
  erro = null,
  onConfirm,
  onCancel
}) {
  if (!aberto) return null;

  return (
    <div className="nl-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="nl-modal nl-modal--sm">
        <div className="nl-modal__header">
          <h3 id="confirm-title">{titulo}</h3>
          <button
            type="button"
            className="nl-icon-close"
            onClick={onCancel}
            disabled={carregando}
            aria-label="Fechar modal"
          >
            ✕
          </button>
        </div>

        <div className="nl-modal__content">
          <p className="nl-muted">{descricao}</p>
          {erro && <p className="nl-inline-error">{erro}</p>}
        </div>

        <div className="nl-modal__footer">
          <Button variant="ghost" onClick={onCancel} disabled={carregando}>
            Cancelar
          </Button>
          <Button variant={varianteConfirmar} loading={carregando} onClick={onConfirm}>
            {carregando ? 'Processando...' : textoConfirmar}
          </Button>
        </div>
      </div>
    </div>
  );
}
