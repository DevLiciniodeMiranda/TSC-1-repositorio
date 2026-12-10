import { useState } from 'react';
import { useNextLevel } from './context/NextLevelContext';
import { Header } from './components/layout/Header';
import { AlertBanner } from './components/ui/AlertBanner';
import { ConfirmModal } from './components/ui/ConfirmModal';
import { LoadingState } from './components/ui/LoadingState';
import { CharacterSidebar } from './components/personagens/CharacterSidebar';
import { CharacterPanel } from './components/personagens/CharacterPanel';
import { CharacterFormModal } from './components/personagens/CharacterFormModal';
import { MissionSummary } from './components/missoes/MissionSummary';
import { MissionFilters } from './components/missoes/MissionFilters';
import { MissionList } from './components/missoes/MissionList';
import { MissionDetailModal } from './components/missoes/MissionDetailModal';
import { MissionFormModal } from './components/missoes/MissionFormModal';

export function App() {
  const {
    apiStatus,
    personagens,
    personagemAtivo,
    personagemAtivoId,
    missoes,
    missoesFiltradas,
    filtros,
    carregandoInicial,
    carregandoMissoes,
    erro,
    notificacao,
    carregarDadosIniciais,
    recarregarMissoes,
    atualizarFiltros,
    limparFiltros,
    selecionarPersonagem,
    criarNovaMissao,
    editarMissao,
    alternarStatusMissao,
    excluirMissao,
    criarNovoPersonagem,
    editarPersonagem,
    excluirPersonagem,
    limparErro,
    limparNotificacao
  } = useNextLevel();

  const [abaAtiva, setAbaAtiva] = useState('missoes');
  const [missaoVisualizadaId, setMissaoVisualizadaId] = useState(null);
  const [modalMissaoAberto, setModalMissaoAberto] = useState(false);
  const [missaoEdicao, setMissaoEdicao] = useState(null);
  const [missaoParaExcluir, setMissaoParaExcluir] = useState(null);
  const [excluindoMissao, setExcluindoMissao] = useState(false);
  const [erroExclusaoMissao, setErroExclusaoMissao] = useState(null);
  const [idProcessandoStatus, setIdProcessandoStatus] = useState(null);

  const [modalPersonagemAberto, setModalPersonagemAberto] = useState(false);
  const [personagemEdicao, setPersonagemEdicao] = useState(null);
  const [personagemParaExcluir, setPersonagemParaExcluir] = useState(null);
  const [excluindoPersonagem, setExcluindoPersonagem] = useState(false);
  const [erroExclusaoPersonagem, setErroExclusaoPersonagem] = useState(null);

  function abrirCriacaoMissao() {
    setMissaoEdicao(null);
    setModalMissaoAberto(true);
  }

  function abrirEdicaoMissao(missao) {
    setMissaoEdicao(missao);
    setModalMissaoAberto(true);
  }

  async function handleSalvarMissao(payload, id) {
    if (id) {
      await editarMissao(id, payload);
    } else {
      await criarNovaMissao(payload);
    }
  }

  async function handleAlternarStatus(missao) {
    setIdProcessandoStatus(missao.id);
    try {
      await alternarStatusMissao(missao);
    } finally {
      setIdProcessandoStatus(null);
    }
  }

  async function handleConfirmarExclusaoMissao() {
    if (!missaoParaExcluir) return;
    setExcluindoMissao(true);
    setErroExclusaoMissao(null);
    try {
      await excluirMissao(missaoParaExcluir.id);
      setMissaoParaExcluir(null);
    } catch (err) {
      setErroExclusaoMissao(err.message);
    } finally {
      setExcluindoMissao(false);
    }
  }

  function abrirCriacaoPersonagem() {
    setPersonagemEdicao(null);
    setModalPersonagemAberto(true);
  }

  function abrirEdicaoPersonagem(personagem) {
    setPersonagemEdicao(personagem);
    setModalPersonagemAberto(true);
  }

  async function handleSalvarPersonagem(payload, id) {
    if (id) {
      await editarPersonagem(id, payload);
    } else {
      await criarNovoPersonagem(payload);
    }
  }

  async function handleConfirmarExclusaoPersonagem() {
    if (!personagemParaExcluir) return;
    setExcluindoPersonagem(true);
    setErroExclusaoPersonagem(null);
    try {
      await excluirPersonagem(personagemParaExcluir.id);
      setPersonagemParaExcluir(null);
    } catch (err) {
      setErroExclusaoPersonagem(err.message);
    } finally {
      setExcluindoPersonagem(false);
    }
  }

  const temFiltros = Boolean(
    filtros.busca || filtros.status || filtros.foco || filtros.personagemId
  );

  return (
    <div className="nl-app">
      <Header
        abaAtiva={abaAtiva}
        onMudarAba={setAbaAtiva}
        apiStatus={apiStatus}
        onAbrirNovaMissao={abrirCriacaoMissao}
      />

      <div className="nl-feedback-container">
        {notificacao && (
          <AlertBanner
            tipo={notificacao.tipo}
            mensagem={notificacao.mensagem}
            onClose={limparNotificacao}
          />
        )}
        {erro && (
          <AlertBanner
            tipo="error"
            titulo="Erro de comunicação com a API"
            mensagem={erro.mensagem}
            detalhes={erro.detalhes}
            onRetry={carregarDadosIniciais}
            onClose={limparErro}
          />
        )}
      </div>

      {carregandoInicial ? (
        <main className="nl-main nl-main--single">
          <section className="nl-panel">
            <LoadingState mensagem="Conectando ao servidor NextLevel e carregando dados..." />
          </section>
        </main>
      ) : (
        <main className="nl-main">
          <CharacterSidebar
            personagens={personagens}
            personagemAtivo={personagemAtivo}
            missoes={missoes}
            filtroPersonagemId={filtros.personagemId}
            onSelecionarPersonagem={selecionarPersonagem}
            onFiltrarPorPersonagem={(id) => {
              setAbaAtiva('missoes');
              atualizarFiltros({ personagemId: id });
            }}
            onNovoPersonagem={abrirCriacaoPersonagem}
          />

          <div className="nl-content-column">
            {abaAtiva === 'missoes' ? (
              <>
                <MissionSummary missoes={missoesFiltradas} />
                <MissionFilters
                  filtros={filtros}
                  personagens={personagens}
                  carregando={carregandoMissoes}
                  onFilterChange={atualizarFiltros}
                  onClear={limparFiltros}
                  onRefresh={() => recarregarMissoes()}
                  onNovaMissao={abrirCriacaoMissao}
                />
                <MissionList
                  missoes={missoesFiltradas}
                  carregando={carregandoMissoes}
                  idEmProcessamento={idProcessandoStatus}
                  temFiltros={temFiltros}
                  onVisualizar={(id) => setMissaoVisualizadaId(id)}
                  onEditar={abrirEdicaoMissao}
                  onExcluir={(m) => {
                    setErroExclusaoMissao(null);
                    setMissaoParaExcluir(m);
                  }}
                  onAlternarStatus={handleAlternarStatus}
                  onLimparFiltros={limparFiltros}
                  onNovaMissao={abrirCriacaoMissao}
                />
              </>
            ) : (
              <CharacterPanel
                personagens={personagens}
                personagemAtivoId={personagemAtivoId}
                onSelecionar={selecionarPersonagem}
                onCriar={abrirCriacaoPersonagem}
                onEditar={abrirEdicaoPersonagem}
                onExcluir={(p) => {
                  setErroExclusaoPersonagem(null);
                  setPersonagemParaExcluir(p);
                }}
              />
            )}
          </div>
        </main>
      )}

      <MissionDetailModal
        missaoId={missaoVisualizadaId}
        onClose={() => setMissaoVisualizadaId(null)}
        onEditar={abrirEdicaoMissao}
        onExcluir={(m) => {
          setErroExclusaoMissao(null);
          setMissaoParaExcluir(m);
        }}
      />

      <MissionFormModal
        aberto={modalMissaoAberto}
        missaoEdicao={missaoEdicao}
        personagens={personagens}
        personagemPadraoId={personagemAtivo?.id}
        onSubmit={handleSalvarMissao}
        onClose={() => setModalMissaoAberto(false)}
      />

      <ConfirmModal
        aberto={Boolean(missaoParaExcluir)}
        titulo="Excluir Missão"
        descricao={
          missaoParaExcluir
            ? `Tem certeza que deseja excluir permanentemente a missão "${missaoParaExcluir.titulo}" (#${missaoParaExcluir.id}) do banco SQLite?`
            : ''
        }
        textoConfirmar="Sim, excluir"
        carregando={excluindoMissao}
        erro={erroExclusaoMissao}
        onConfirm={handleConfirmarExclusaoMissao}
        onCancel={() => setMissaoParaExcluir(null)}
      />

      <CharacterFormModal
        aberto={modalPersonagemAberto}
        personagemEdicao={personagemEdicao}
        onSubmit={handleSalvarPersonagem}
        onClose={() => setModalPersonagemAberto(false)}
      />

      <ConfirmModal
        aberto={Boolean(personagemParaExcluir)}
        titulo="Excluir Personagem"
        descricao={
          personagemParaExcluir
            ? `Tem certeza que deseja excluir "${personagemParaExcluir.nome}"? Todas as missões vinculadas a este personagem também serão removidas (ON DELETE CASCADE).`
            : ''
        }
        textoConfirmar="Excluir Personagem"
        carregando={excluindoPersonagem}
        erro={erroExclusaoPersonagem}
        onConfirm={handleConfirmarExclusaoPersonagem}
        onCancel={() => setPersonagemParaExcluir(null)}
      />
    </div>
  );
}

export default App;
