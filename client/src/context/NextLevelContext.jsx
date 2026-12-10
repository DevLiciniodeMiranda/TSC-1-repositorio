import { createContext, useCallback, useContext, useEffect, useReducer } from 'react';
import {
  atualizarMissao,
  atualizarPersonagem,
  criarMissao,
  criarPersonagem,
  listarMissoes,
  listarPersonagens,
  removerMissao,
  removerPersonagem,
  verificarSaudeApi
} from '../services/api';

const NextLevelContext = createContext(null);

const ESTADO_INICIAL = {
  apiStatus: 'checking',
  personagens: [],
  personagemAtivoId: null,
  missoes: [],
  filtros: {
    busca: '',
    status: '',
    foco: '',
    personagemId: ''
  },
  carregandoInicial: true,
  carregandoMissoes: false,
  erro: null,
  notificacao: null
};

function reducer(state, action) {
  switch (action.type) {
    case 'DEFINIR_API_STATUS':
      return { ...state, apiStatus: action.payload };
    case 'INICIAR_CARREGAMENTO_INICIAL':
      return { ...state, carregandoInicial: true, erro: null };
    case 'CONCLUIR_CARREGAMENTO_INICIAL': {
      const personagens = action.payload.personagens;
      const ativoAtualExiste = personagens.some((p) => p.id === state.personagemAtivoId);
      const personagemAtivoId = ativoAtualExiste
        ? state.personagemAtivoId
        : personagens[0]?.id ?? null;

      return {
        ...state,
        apiStatus: 'online',
        personagens,
        personagemAtivoId,
        missoes: action.payload.missoes,
        carregandoInicial: false,
        carregandoMissoes: false,
        erro: null
      };
    }
    case 'INICIAR_CARREGAMENTO_MISSOES':
      return { ...state, carregandoMissoes: true, erro: null };
    case 'DEFINIR_MISSOES':
      return {
        ...state,
        apiStatus: 'online',
        missoes: action.payload,
        carregandoMissoes: false,
        erro: null
      };
    case 'DEFINIR_PERSONAGENS': {
      const personagens = action.payload;
      const ativoExiste = personagens.some((p) => p.id === state.personagemAtivoId);
      return {
        ...state,
        personagens,
        personagemAtivoId: ativoExiste ? state.personagemAtivoId : personagens[0]?.id ?? null
      };
    }
    case 'SELECIONAR_PERSONAGEM':
      return { ...state, personagemAtivoId: action.payload };
    case 'ATUALIZAR_FILTROS':
      return { ...state, filtros: { ...state.filtros, ...action.payload } };
    case 'LIMPAR_FILTROS':
      return {
        ...state,
        filtros: { busca: '', status: '', foco: '', personagemId: '' }
      };
    case 'DEFINIR_ERRO':
      return {
        ...state,
        carregandoInicial: false,
        carregandoMissoes: false,
        apiStatus: action.payload?.status === 0 ? 'offline' : state.apiStatus,
        erro: action.payload
      };
    case 'LIMPAR_ERRO':
      return { ...state, erro: null };
    case 'DEFINIR_NOTIFICACAO':
      return { ...state, notificacao: action.payload };
    case 'LIMPAR_NOTIFICACAO':
      return { ...state, notificacao: null };
    default:
      return state;
  }
}

export function NextLevelProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, ESTADO_INICIAL);

  const exibirNotificacao = useCallback((tipo, mensagem) => {
    dispatch({ type: 'DEFINIR_NOTIFICACAO', payload: { tipo, mensagem } });
  }, []);

  const recarregarMissoes = useCallback(
    async (filtrosAlvo) => {
      const filtrosAtivos = filtrosAlvo ?? state.filtros;
      dispatch({ type: 'INICIAR_CARREGAMENTO_MISSOES' });
      try {
        const resposta = await listarMissoes({
          status: filtrosAtivos.status,
          foco: filtrosAtivos.foco,
          personagemId: filtrosAtivos.personagemId
        });
        dispatch({ type: 'DEFINIR_MISSOES', payload: resposta.dados || [] });
      } catch (err) {
        dispatch({
          type: 'DEFINIR_ERRO',
          payload: {
            status: err.status ?? 0,
            mensagem: err.message,
            detalhes: err.detalhes || []
          }
        });
      }
    },
    [state.filtros]
  );

  const carregarDadosIniciais = useCallback(async () => {
    dispatch({ type: 'INICIAR_CARREGAMENTO_INICIAL' });
    try {
      await verificarSaudeApi();
      const [respPersonagens, respMissoes] = await Promise.all([
        listarPersonagens(),
        listarMissoes()
      ]);
      dispatch({
        type: 'CONCLUIR_CARREGAMENTO_INICIAL',
        payload: {
          personagens: respPersonagens.dados || [],
          missoes: respMissoes.dados || []
        }
      });
    } catch (err) {
      dispatch({ type: 'DEFINIR_API_STATUS', payload: 'offline' });
      dispatch({
        type: 'DEFINIR_ERRO',
        payload: {
          status: err.status ?? 0,
          mensagem: err.message,
          detalhes: err.detalhes || []
        }
      });
    }
  }, []);

  useEffect(() => {
    carregarDadosIniciais();
  }, [carregarDadosIniciais]);

  useEffect(() => {
    if (!state.notificacao) return undefined;
    const timer = setTimeout(() => {
      dispatch({ type: 'LIMPAR_NOTIFICACAO' });
    }, 5000);
    return () => clearTimeout(timer);
  }, [state.notificacao]);

  const atualizarFiltros = useCallback(
    async (parcial) => {
      const proximosFiltros = { ...state.filtros, ...parcial };
      dispatch({ type: 'ATUALIZAR_FILTROS', payload: parcial });

      const precisaConsultarApi =
        'status' in parcial || 'foco' in parcial || 'personagemId' in parcial;
      if (precisaConsultarApi) {
        await recarregarMissoes(proximosFiltros);
      }
    },
    [state.filtros, recarregarMissoes]
  );

  const limparFiltros = useCallback(async () => {
    const limpos = { busca: '', status: '', foco: '', personagemId: '' };
    dispatch({ type: 'LIMPAR_FILTROS' });
    await recarregarMissoes(limpos);
  }, [recarregarMissoes]);

  const criarNovaMissao = useCallback(
    async (payload) => {
      const resposta = await criarMissao(payload);
      await recarregarMissoes(state.filtros);
      exibirNotificacao('success', resposta.mensagem || 'Missão criada com sucesso.');
      return resposta.dados;
    },
    [state.filtros, recarregarMissoes, exibirNotificacao]
  );

  const editarMissao = useCallback(
    async (id, payload) => {
      const resposta = await atualizarMissao(id, payload);
      await recarregarMissoes(state.filtros);
      exibirNotificacao('success', resposta.mensagem || 'Missão atualizada com sucesso.');
      return resposta.dados;
    },
    [state.filtros, recarregarMissoes, exibirNotificacao]
  );

  const alternarStatusMissao = useCallback(
    async (missao) => {
      const proximoStatus = missao.status === 'concluida' ? 'pendente' : 'concluida';
      try {
        const resposta = await atualizarMissao(missao.id, { status: proximoStatus });
        await recarregarMissoes(state.filtros);
        exibirNotificacao(
          'success',
          proximoStatus === 'concluida'
            ? `Missão "${missao.titulo}" concluída! (+${missao.recompensa_xp} XP)`
            : `Missão "${missao.titulo}" reaberta como pendente.`
        );
        return resposta.dados;
      } catch (err) {
        dispatch({
          type: 'DEFINIR_ERRO',
          payload: {
            status: err.status ?? 0,
            mensagem: err.message,
            detalhes: err.detalhes || []
          }
        });
        throw err;
      }
    },
    [state.filtros, recarregarMissoes, exibirNotificacao]
  );

  const excluirMissao = useCallback(
    async (id) => {
      const resposta = await removerMissao(id);
      await recarregarMissoes(state.filtros);
      exibirNotificacao('success', resposta.mensagem || 'Missão removida com sucesso.');
      return resposta.dados;
    },
    [state.filtros, recarregarMissoes, exibirNotificacao]
  );

  const criarNovoPersonagem = useCallback(
    async (payload) => {
      const resposta = await criarPersonagem(payload);
      const lista = await listarPersonagens();
      dispatch({ type: 'DEFINIR_PERSONAGENS', payload: lista.dados || [] });
      if (resposta.dados?.id) {
        dispatch({ type: 'SELECIONAR_PERSONAGEM', payload: resposta.dados.id });
      }
      exibirNotificacao('success', resposta.mensagem || 'Personagem criado com sucesso.');
      return resposta.dados;
    },
    [exibirNotificacao]
  );

  const editarPersonagem = useCallback(
    async (id, payload) => {
      const resposta = await atualizarPersonagem(id, payload);
      const [listaPersonagens] = await Promise.all([
        listarPersonagens(),
        recarregarMissoes(state.filtros)
      ]);
      dispatch({ type: 'DEFINIR_PERSONAGENS', payload: listaPersonagens.dados || [] });
      exibirNotificacao('success', resposta.mensagem || 'Personagem atualizado com sucesso.');
      return resposta.dados;
    },
    [state.filtros, recarregarMissoes, exibirNotificacao]
  );

  const excluirPersonagem = useCallback(
    async (id) => {
      const resposta = await removerPersonagem(id);
      const [listaPersonagens] = await Promise.all([
        listarPersonagens(),
        recarregarMissoes(
          state.filtros.personagemId === String(id)
            ? { ...state.filtros, personagemId: '' }
            : state.filtros
        )
      ]);
      if (state.filtros.personagemId === String(id)) {
        dispatch({ type: 'ATUALIZAR_FILTROS', payload: { personagemId: '' } });
      }
      dispatch({ type: 'DEFINIR_PERSONAGENS', payload: listaPersonagens.dados || [] });
      exibirNotificacao('success', resposta.mensagem || 'Personagem removido com sucesso.');
      return resposta.dados;
    },
    [state.filtros, recarregarMissoes, exibirNotificacao]
  );

  const selecionarPersonagem = useCallback((id) => {
    dispatch({ type: 'SELECIONAR_PERSONAGEM', payload: id });
  }, []);

  const limparErro = useCallback(() => {
    dispatch({ type: 'LIMPAR_ERRO' });
  }, []);

  const limparNotificacao = useCallback(() => {
    dispatch({ type: 'LIMPAR_NOTIFICACAO' });
  }, []);

  const missoesFiltradas = state.missoes.filter((missao) => {
    const termo = state.filtros.busca.trim().toLowerCase();
    if (!termo) return true;
    return (
      missao.titulo.toLowerCase().includes(termo) ||
      (missao.personagem_nome || '').toLowerCase().includes(termo) ||
      String(missao.id) === termo
    );
  });

  const personagemAtivo =
    state.personagens.find((p) => p.id === state.personagemAtivoId) ||
    state.personagens[0] ||
    null;

  const value = {
    ...state,
    missoesFiltradas,
    personagemAtivo,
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
  };

  return <NextLevelContext.Provider value={value}>{children}</NextLevelContext.Provider>;
}

export function useNextLevel() {
  const ctx = useContext(NextLevelContext);
  if (!ctx) {
    throw new Error('useNextLevel deve ser usado dentro de um NextLevelProvider.');
  }
  return ctx;
}
