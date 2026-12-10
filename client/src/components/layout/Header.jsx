import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export function Header({ abaAtiva, onMudarAba, apiStatus, onAbrirNovaMissao }) {
  const statusConfig = {
    online: { rotulo: 'API Online (SQLite)', variant: 'concluida' },
    offline: { rotulo: 'API Offline', variant: 'falhada' },
    checking: { rotulo: 'Verificando API...', variant: 'pendente' }
  }[apiStatus] || { rotulo: 'API', variant: 'neutral' };

  return (
    <header className="nl-header">
      <div className="nl-header__brand">
        <div className="nl-logo-mark" aria-hidden="true">NL</div>
        <div>
          <h1>NextLevel</h1>
          <p className="nl-header__subtitle">O RPG da sua evolução pessoal • Etapa 08 (React)</p>
        </div>
      </div>

      <nav className="nl-nav" aria-label="Navegação principal">
        <button
          type="button"
          className={`nl-nav__link ${abaAtiva === 'missoes' ? 'ativo' : ''}`}
          onClick={() => onMudarAba('missoes')}
        >
          Quadro de Missões
        </button>
        <button
          type="button"
          className={`nl-nav__link ${abaAtiva === 'personagens' ? 'ativo' : ''}`}
          onClick={() => onMudarAba('personagens')}
        >
          Personagens
        </button>
      </nav>

      <div className="nl-header__actions">
        <Badge variant={statusConfig.variant}>{statusConfig.rotulo}</Badge>
        <Button variant="primary" size="sm" onClick={onAbrirNovaMissao}>
          + Nova Missão
        </Button>
      </div>
    </header>
  );
}
