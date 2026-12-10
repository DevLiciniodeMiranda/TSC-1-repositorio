import { calcularProgressoNivel } from '../../utils/formatters';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export function CharacterSidebar({
  personagens,
  personagemAtivo,
  missoes,
  filtroPersonagemId,
  onSelecionarPersonagem,
  onFiltrarPorPersonagem,
  onNovoPersonagem
}) {
  if (!personagemAtivo) {
    return (
      <aside className="nl-panel nl-sidebar" aria-label="Ficha do Personagem">
        <h2>Ficha do Herói</h2>
        <p className="nl-muted">Nenhum personagem encontrado na API.</p>
        <Button variant="primary" size="sm" onClick={onNovoPersonagem}>
          + Criar Personagem
        </Button>
      </aside>
    );
  }

  const missoesDoHeroi = missoes.filter((m) => m.personagem_id === personagemAtivo.id);
  const xpExtraMissoes = missoesDoHeroi
    .filter((m) => m.status === 'concluida')
    .reduce((acc, m) => acc + Number(m.recompensa_xp || 0), 0);
  const xpExibido = Number(personagemAtivo.xp || 0) + xpExtraMissoes;
  const { metaNivel, percentual } = calcularProgressoNivel(xpExibido, personagemAtivo.nivel);
  const filtrandoEste = filtroPersonagemId === String(personagemAtivo.id);

  return (
    <aside className="nl-panel nl-sidebar" aria-label="Ficha do Personagem">
      <div className="nl-sidebar__header">
        <div className="nl-avatar" aria-hidden="true">
          {personagemAtivo.nome.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <h2>{personagemAtivo.nome}</h2>
          <div className="nl-sidebar__badges">
            <Badge variant="primary">{personagemAtivo.classe}</Badge>
            <Badge variant="gold">Nível {personagemAtivo.nivel}</Badge>
          </div>
        </div>
      </div>

      <div className="nl-xp-box">
        <div className="nl-xp-box__labels">
          <span>Experiência (XP)</span>
          <strong>
            {xpExibido} / {metaNivel} XP
          </strong>
        </div>
        <div className="nl-progress-track" aria-label="Barra de experiência">
          <div className="nl-progress-fill" style={{ width: `${percentual}%` }} />
        </div>
      </div>

      <div className="nl-sidebar__stats">
        <div>
          <span className="nl-muted">Ouro</span>
          <strong>{personagemAtivo.ouro} moedas</strong>
        </div>
        <div>
          <span className="nl-muted">Missões listadas</span>
          <strong>{missoesDoHeroi.length}</strong>
        </div>
      </div>

      {personagens.length > 1 && (
        <div className="nl-field">
          <label htmlFor="seletor-heroi">Alternar herói ativo</label>
          <select
            id="seletor-heroi"
            value={String(personagemAtivo.id)}
            onChange={(e) => onSelecionarPersonagem(Number(e.target.value))}
          >
            {personagens.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.nome} ({p.classe})
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="nl-sidebar__actions">
        <Button
          variant={filtrandoEste ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => onFiltrarPorPersonagem(filtrandoEste ? '' : String(personagemAtivo.id))}
        >
          {filtrandoEste ? 'Mostrando só este herói (Limpar)' : 'Filtrar missões deste herói'}
        </Button>
        <Button variant="primary" size="sm" onClick={onNovoPersonagem}>
          + Novo Personagem
        </Button>
      </div>
    </aside>
  );
}
