import { FOCOS, STATUS_MISSAO } from '../../utils/formatters';
import { Button } from '../ui/Button';

export function MissionFilters({
  filtros,
  personagens,
  carregando,
  onFilterChange,
  onClear,
  onRefresh,
  onNovaMissao
}) {
  const temFiltroAtivo = Boolean(
    filtros.busca || filtros.status || filtros.foco || filtros.personagemId
  );

  return (
    <section className="nl-panel nl-filters" aria-label="Filtros de missões">
      <div className="nl-filters__top">
        <div>
          <h2>Quadro de Missões</h2>
          <p className="nl-muted">
            Consulte, visualize detalhes, crie, edite ou remova missões direto na API SQLite.
          </p>
        </div>
        <div className="nl-filters__top-actions">
          <Button variant="secondary" size="sm" onClick={onRefresh} loading={carregando}>
            Atualizar
          </Button>
          <Button variant="primary" size="sm" onClick={onNovaMissao}>
            + Nova Missão
          </Button>
        </div>
      </div>

      <div className="nl-filters__grid">
        <div className="nl-field">
          <label htmlFor="filtro-busca">Buscar por título ou ID</label>
          <input
            id="filtro-busca"
            type="text"
            placeholder="Ex: Estudar, CSS, #2..."
            value={filtros.busca}
            onChange={(e) => onFilterChange({ busca: e.target.value })}
          />
        </div>

        <div className="nl-field">
          <label htmlFor="filtro-status">Status</label>
          <select
            id="filtro-status"
            value={filtros.status}
            onChange={(e) => onFilterChange({ status: e.target.value })}
          >
            <option value="">Todos os status</option>
            {STATUS_MISSAO.map((item) => (
              <option key={item.valor} value={item.valor}>
                {item.rotulo}
              </option>
            ))}
          </select>
        </div>

        <div className="nl-field">
          <label htmlFor="filtro-foco">Foco</label>
          <select
            id="filtro-foco"
            value={filtros.foco}
            onChange={(e) => onFilterChange({ foco: e.target.value })}
          >
            <option value="">Todos os focos</option>
            {FOCOS.map((item) => (
              <option key={item.valor} value={item.valor}>
                {item.rotulo}
              </option>
            ))}
          </select>
        </div>

        <div className="nl-field">
          <label htmlFor="filtro-personagem">Personagem</label>
          <select
            id="filtro-personagem"
            value={filtros.personagemId}
            onChange={(e) => onFilterChange({ personagemId: e.target.value })}
          >
            <option value="">Todos os personagens</option>
            {personagens.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.nome} ({p.classe})
              </option>
            ))}
          </select>
        </div>
      </div>

      {temFiltroAtivo && (
        <div className="nl-filters__footer">
          <Button variant="ghost" size="sm" onClick={onClear}>
            Limpar filtros
          </Button>
        </div>
      )}
    </section>
  );
}
