import {
  formatarDataHora,
  obterRotuloDificuldade,
  obterRotuloFoco,
  obterRotuloStatus
} from '../../utils/formatters';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export function MissionCard({
  missao,
  processando,
  onVisualizar,
  onEditar,
  onExcluir,
  onAlternarStatus
}) {
  const concluida = missao.status === 'concluida';

  return (
    <article className={`nl-mission-card ${concluida ? 'nl-mission-card--concluida' : ''}`}>
      <div className="nl-mission-card__header">
        <div className="nl-mission-card__title-group">
          <span className="nl-mission-card__id">#{missao.id}</span>
          <h3>{missao.titulo}</h3>
        </div>
        <Badge variant={missao.status}>{obterRotuloStatus(missao.status)}</Badge>
      </div>

      <div className="nl-mission-card__badges">
        <Badge variant="primary">{obterRotuloFoco(missao.foco)}</Badge>
        <Badge variant={missao.dificuldade}>
          Dificuldade: {obterRotuloDificuldade(missao.dificuldade)}
        </Badge>
        <Badge variant="gold">
          +{missao.recompensa_xp} XP • +{missao.recompensa_ouro} Ouro
        </Badge>
      </div>

      <div className="nl-mission-card__meta">
        <span>
          <strong>Herói:</strong> {missao.personagem_nome || `Personagem #${missao.personagem_id}`}
        </span>
        <span>
          <strong>Criada em:</strong> {formatarDataHora(missao.criado_em)}
        </span>
      </div>

      <div className="nl-mission-card__actions">
        <Button variant="secondary" size="sm" onClick={() => onVisualizar(missao.id)}>
          Visualizar
        </Button>
        <Button
          variant={concluida ? 'ghost' : 'success'}
          size="sm"
          loading={processando}
          onClick={() => onAlternarStatus(missao)}
        >
          {concluida ? 'Reabrir' : 'Concluir'}
        </Button>
        <Button variant="primary" size="sm" onClick={() => onEditar(missao)}>
          Editar
        </Button>
        <Button variant="danger" size="sm" onClick={() => onExcluir(missao)}>
          Excluir
        </Button>
      </div>
    </article>
  );
}
