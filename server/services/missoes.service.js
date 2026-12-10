import { AppError, traduzirErroBanco } from './app-error.js';
import { findPersonagemById } from '../repositories/personagens.repo.js';
import {
  createMissao,
  deleteMissaoById,
  findAllMissoes,
  findMissaoById,
  updateMissaoById
} from '../repositories/missoes.repo.js';

const FOCOS_VALIDOS = ['estudos', 'academia', 'nextlevel'];
const DIFICULDADES_VALIDAS = ['facil', 'medio', 'dificil'];
const STATUS_VALIDOS = ['pendente', 'concluida', 'falhada'];

const RECOMPENSAS_POR_DIFICULDADE = {
  facil: { xp: 15, ouro: 10 },
  medio: { xp: 25, ouro: 15 },
  dificil: { xp: 40, ouro: 25 }
};

function validarIdNumerico(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'O ID informado deve ser um número inteiro positivo.', []);
  }
  return id;
}

export function listarMissoesService(query = {}) {
  try {
    const filtros = {};
    if (query.status) filtros.status = String(query.status).trim();
    if (query.foco) filtros.foco = String(query.foco).trim();
    if (query.personagem_id !== undefined) {
      filtros.personagemId = validarIdNumerico(query.personagem_id);
    }

    const dados = findAllMissoes(filtros);
    return { total: dados.length, dados };
  } catch (err) {
    throw traduzirErroBanco(err);
  }
}

export function buscarMissaoPorIdService(rawId) {
  try {
    const id = validarIdNumerico(rawId);
    const missao = findMissaoById(id);
    if (!missao) {
      throw new AppError(404, `Missão com ID ${id} não encontrada.`, []);
    }
    return { dados: missao };
  } catch (err) {
    throw traduzirErroBanco(err);
  }
}

export function criarMissaoService(payload) {
  try {
    const detalhes = [];
    const body = payload && typeof payload === 'object' ? payload : {};

    const personagemId = body.personagem_id === undefined ? 1 : Number(body.personagem_id);
    if (!Number.isInteger(personagemId) || personagemId <= 0) {
      detalhes.push('O campo "personagem_id" deve ser um inteiro positivo.');
    }

    const titulo = typeof body.titulo === 'string' ? body.titulo.trim() : '';
    if (titulo.length < 3) {
      detalhes.push('O campo "titulo" é obrigatório e deve ter pelo menos 3 caracteres.');
    }

    const foco = body.foco === undefined ? 'estudos' : String(body.foco).trim();
    if (!FOCOS_VALIDOS.includes(foco)) {
      detalhes.push(`O campo "foco" deve ser um de: ${FOCOS_VALIDOS.join(', ')}.`);
    }

    const dificuldade = body.dificuldade === undefined ? 'facil' : String(body.dificuldade).trim();
    if (!DIFICULDADES_VALIDAS.includes(dificuldade)) {
      detalhes.push(`O campo "dificuldade" deve ser uma de: ${DIFICULDADES_VALIDAS.join(', ')}.`);
    }

    const status = body.status === undefined ? 'pendente' : String(body.status).trim();
    if (!STATUS_VALIDOS.includes(status)) {
      detalhes.push(`O campo "status" deve ser um de: ${STATUS_VALIDOS.join(', ')}.`);
    }

    if (detalhes.length > 0) {
      throw new AppError(400, 'Dados inválidos para criar a missão.', detalhes);
    }

    const personagem = findPersonagemById(personagemId);
    if (!personagem) {
      throw new AppError(404, `Personagem com ID ${personagemId} não encontrado.`, []);
    }

    const padraoRecompensa = RECOMPENSAS_POR_DIFICULDADE[dificuldade];
    const recompensaXp = body.recompensa_xp === undefined ? padraoRecompensa.xp : Number(body.recompensa_xp);
    const recompensaOuro = body.recompensa_ouro === undefined ? padraoRecompensa.ouro : Number(body.recompensa_ouro);

    const criada = createMissao({
      personagemId,
      titulo,
      foco,
      dificuldade,
      status,
      recompensaXp,
      recompensaOuro
    });

    return {
      mensagem: 'Missão criada com sucesso.',
      dados: criada
    };
  } catch (err) {
    throw traduzirErroBanco(err);
  }
}

export function atualizarMissaoService(rawId, payload) {
  try {
    const id = validarIdNumerico(rawId);
    const existente = findMissaoById(id);
    if (!existente) {
      throw new AppError(404, `Missão com ID ${id} não encontrada.`, []);
    }

    const body = payload && typeof payload === 'object' ? payload : {};
    const detalhes = [];
    const camposAtualizar = {};

    if (body.titulo !== undefined) {
      const titulo = typeof body.titulo === 'string' ? body.titulo.trim() : '';
      if (titulo.length < 3) {
        detalhes.push('O campo "titulo" deve ter pelo menos 3 caracteres.');
      } else {
        camposAtualizar.titulo = titulo;
      }
    }

    if (body.foco !== undefined) {
      const foco = String(body.foco).trim();
      if (!FOCOS_VALIDOS.includes(foco)) {
        detalhes.push(`O campo "foco" deve ser um de: ${FOCOS_VALIDOS.join(', ')}.`);
      } else {
        camposAtualizar.foco = foco;
      }
    }

    if (body.dificuldade !== undefined) {
      const dificuldade = String(body.dificuldade).trim();
      if (!DIFICULDADES_VALIDAS.includes(dificuldade)) {
        detalhes.push(`O campo "dificuldade" deve ser uma de: ${DIFICULDADES_VALIDAS.join(', ')}.`);
      } else {
        camposAtualizar.dificuldade = dificuldade;
        const padrao = RECOMPENSAS_POR_DIFICULDADE[dificuldade];
        camposAtualizar.recompensa_xp = padrao.xp;
        camposAtualizar.recompensa_ouro = padrao.ouro;
      }
    }

    if (body.status !== undefined) {
      const status = String(body.status).trim();
      if (!STATUS_VALIDOS.includes(status)) {
        detalhes.push(`O campo "status" deve ser um de: ${STATUS_VALIDOS.join(', ')}.`);
      } else {
        camposAtualizar.status = status;
      }
    }

    if (detalhes.length > 0) {
      throw new AppError(400, 'Dados inválidos para atualizar a missão.', detalhes);
    }

    const atualizada = updateMissaoById(id, camposAtualizar);
    return {
      mensagem: 'Missão atualizada com sucesso.',
      dados: atualizada
    };
  } catch (err) {
    throw traduzirErroBanco(err);
  }
}

export function removerMissaoService(rawId) {
  try {
    const id = validarIdNumerico(rawId);
    const removida = deleteMissaoById(id);
    if (!removida) {
      throw new AppError(404, `Missão com ID ${id} não encontrada.`, []);
    }
    return {
      mensagem: 'Missão removida com sucesso.',
      dados: removida
    };
  } catch (err) {
    throw traduzirErroBanco(err);
  }
}