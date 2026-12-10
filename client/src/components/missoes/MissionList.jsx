import { LoadingState } from '../ui/LoadingState';
import { Button } from '../ui/Button';
import { MissionCard } from './MissionCard';

export function MissionList({
  missoes,
  carregando,
  idEmProcessamento,
  temFiltros,
  onVisualizar,
  onEditar,
  onExcluir,
  onAlternarStatus,
  onLimparFiltros,
  onNovaMissao
}) {
  if (carregando) {
    return (
      <section className="nl-panel">
        <LoadingState mensagem="Consultando missões na API do NextLevel..." />
      </section>
    );
  }

  if (missoes.length === 0) {
    return (
      <section className="nl-panel nl-empty-state">
        <h3>Nenhuma missão encontrada</h3>
        <p className="nl-muted">
          {temFiltros
            ? 'Nenhuma missão corresponde aos filtros aplicados no momento.'
            : 'Seu quadro está vazio. Crie sua primeira missão para começar a acumular XP.'}
        </p>
        <div className="nl-empty-state__actions">
          {temFiltros && (
            <Button variant="secondary" onClick={onLimparFiltros}>
              Limpar filtros
            </Button>
          )}
          <Button variant="primary" onClick={onNovaMissao}>
            + Criar nova missão
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="nl-mission-list" aria-label="Lista de missões">
      {missoes.map((missao) => (
        <MissionCard
          key={missao.id}
          missao={missao}
          processando={idEmProcessamento === missao.id}
          onVisualizar={onVisualizar}
          onEditar={onEditar}
          onExcluir={onExcluir}
          onAlternarStatus={onAlternarStatus}
        />
      ))}
    </section>
  );
}
