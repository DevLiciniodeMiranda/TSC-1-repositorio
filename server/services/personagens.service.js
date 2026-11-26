import { AppError, traduzirErroBanco } from './app-error.js';
import {
  createPersonagem,
  deletePersonagemById,
  findAllPersonagens,
  findPersonagemById,
  updatePersonagemById
} from '../repositories/personagens.repo.js';
import { findAllMissoes } from '../repositories/missoes.repo.js';

function validarIdNumerico(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'O ID informado deve ser um número inteiro positivo.', []);
  }
  return id;
}

export function listarPersonagensService() {
  try {
    const dados = findAllPersonagens();
    return { total: dados.length, dados };
  } catch (err) {
    throw traduzirErroBanco(err);
  }
}

export function buscarPersonagemPorIdService(rawId) {
  try {
    const id = validarIdNumerico(rawId);
    const personagem = findPersonagemById(id);
    if (!personagem) {
      throw new AppError(404, `Personagem com ID ${id} não encontrado.`, []);
    }
    const missoes = findAllMissoes({ personagemId: id });
    return { dados: { ...personagem, missoes } };
  } catch (err) {
    throw traduzirErroBanco(err);
  }
}

export function criarPersonagemService(payload) {
  try {
    const body = payload && typeof payload === 'object' ? payload : {};
    const detalhes = [];

    const nome = typeof body.nome === 'string' ? body.nome.trim() : '';
    if (nome.length < 2) {
      detalhes.push('O campo "nome" é obrigatório e deve ter pelo menos 2 caracteres.');
    }

    const classe = typeof body.classe === 'string' ? body.classe.trim() : '';
    if (classe.length < 2) {
      detalhes.push('O campo "classe" é obrigatório e deve ter pelo menos 2 caracteres.');
    }

    if (detalhes.length > 0) {
      throw new AppError(400, 'Dados inválidos para criar o personagem.', detalhes);
    }

    const criado = createPersonagem({ nome, classe });
    return { mensagem: 'Personagem criado com sucesso.', dados: criado };
  } catch (err) {
    throw traduzirErroBanco(err);
  }
}

export function atualizarPersonagemService(rawId, payload) {
  try {
    const id = validarIdNumerico(rawId);
    const existente = findPersonagemById(id);
    if (!existente) {
      throw new AppError(404, `Personagem com ID ${id} não encontrado.`, []);
    }

    const body = payload && typeof payload === 'object' ? payload : {};
    const detalhes = [];
    const campos = {};

    if (body.nome !== undefined) {
      const nome = typeof body.nome === 'string' ? body.nome.trim() : '';
      if (nome.length < 2) detalhes.push('O campo "nome" deve ter pelo menos 2 caracteres.');
      else campos.nome = nome;
    }

    if (body.classe !== undefined) {
      const classe = typeof body.classe === 'string' ? body.classe.trim() : '';
      if (classe.length < 2) detalhes.push('O campo "classe" deve ter pelo menos 2 caracteres.');
      else campos.classe = classe;
    }

    if (detalhes.length > 0) {
      throw new AppError(400, 'Dados inválidos para atualizar o personagem.', detalhes);
    }

    const atualizado = updatePersonagemById(id, campos);
    return { mensagem: 'Personagem atualizado com sucesso.', dados: atualizado };
  } catch (err) {
    throw traduzirErroBanco(err);
  }
}

export function removerPersonagemService(rawId) {
  try {
    const id = validarIdNumerico(rawId);
    const removido = deletePersonagemById(id);
    if (!removido) {
      throw new AppError(404, `Personagem com ID ${id} não encontrado.`, []);
    }
    return { mensagem: 'Personagem removido com sucesso.', dados: removido };
  } catch (err) {
    throw traduzirErroBanco(err);
  }
}