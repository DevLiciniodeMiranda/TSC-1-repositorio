import { formatarDataHora } from '../../utils/formatters';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export function CharacterPanel({
  personagens,
  personagemAtivoId,
  onSelecionar,
  onCriar,
  onEditar,
  onExcluir
}) {
  return (
    <section className="nl-panel" aria-label="Gestão de Personagens">
      <div className="nl-filters__top">
        <div>
          <h2>Personagens do Reino</h2>
          <p className="nl-muted">
            Relacionamento 1:N no SQLite — cada personagem possui suas próprias missões vinculadas.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={onCriar}>
          + Novo Personagem
        </Button>
      </div>

      {personagens.length === 0 ? (
        <div className="nl-empty-state">
          <h3>Nenhum personagem cadastrado</h3>
          <p className="nl-muted">Crie um personagem para vincular novas missões.</p>
        </div>
      ) : (
        <div className="nl-char-grid">
          {personagens.map((p) => {
            const ativo = p.id === personagemAtivoId;
            return (
              <article key={p.id} className={`nl-mission-card ${ativo ? 'nl-char-card--ativo' : ''}`}>
                <div className="nl-mission-card__header">
                  <div className="nl-mission-card__title-group">
                    <span className="nl-mission-card__id">#{p.id}</span>
                    <h3>{p.nome}</h3>
                  </div>
                  {ativo && <Badge variant="concluida">Ativo</Badge>}
                </div>

                <div className="nl-mission-card__badges">
                  <Badge variant="primary">{p.classe}</Badge>
                  <Badge variant="gold">Nível {p.nivel}</Badge>
                  <Badge variant="neutral">{p.xp} XP • {p.ouro} Ouro</Badge>
                </div>

                <div className="nl-mission-card__meta">
                  <span>
                    <strong>Criado em:</strong> {formatarDataHora(p.criado_em)}
                  </span>
                </div>

                <div className="nl-mission-card__actions">
                  {!ativo && (
                    <Button variant="secondary" size="sm" onClick={() => onSelecionar(p.id)}>
                      Definir ativo
                    </Button>
                  )}
                  <Button variant="primary" size="sm" onClick={() => onEditar(p)}>
                    Editar
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => onExcluir(p)}>
                    Excluir
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
