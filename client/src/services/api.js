const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(mensagem, status = 0, detalhes = []) {
    super(mensagem);
    this.name = 'ApiError';
    this.status = status;
    this.detalhes = Array.isArray(detalhes) ? detalhes : [];
  }
}

async function requisitar(caminho, opcoes = {}) {
  const url = `${API_BASE_URL}${caminho}`;
  const cabecalhos = {
    Accept: 'application/json',
    ...(opcoes.body ? { 'Content-Type': 'application/json' } : {}),
    ...opcoes.headers
  };

  let resposta;
  try {
    resposta = await fetch(url, {
      ...opcoes,
      headers: cabecalhos
    });
  } catch {
    throw new ApiError(
      'Não foi possível conectar à API do NextLevel. Verifique se o servidor backend está rodando em http://localhost:3000.',
      0,
      ['Execute "cd server && npm start" para iniciar a API REST com SQLite.']
    );
  }

  let dados = null;
  try {
    dados = await resposta.json();
  } catch {
    dados = null;
  }

  if (!resposta.ok) {
    const mensagem =
      dados?.erro?.mensagem ||
      `A API retornou um erro inesperado (HTTP ${resposta.status}).`;
    const detalhes = dados?.erro?.detalhes || [];
    throw new ApiError(mensagem, resposta.status, detalhes);
  }

  return dados;
}

export function verificarSaudeApi() {
  return requisitar('/health');
}

export function listarMissoes({ status, foco, personagemId } = {}) {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (foco) params.set('foco', foco);
  if (personagemId) params.set('personagem_id', String(personagemId));
  const query = params.toString();
  return requisitar(`/missoes${query ? `?${query}` : ''}`);
}

export function buscarMissaoPorId(id) {
  return requisitar(`/missoes/${id}`);
}

export function criarMissao(payload) {
  return requisitar('/missoes', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function atualizarMissao(id, payload) {
  return requisitar(`/missoes/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload)
  });
}

export function removerMissao(id) {
  return requisitar(`/missoes/${id}`, {
    method: 'DELETE'
  });
}

export function listarPersonagens() {
  return requisitar('/personagens');
}

export function buscarPersonagemPorId(id) {
  return requisitar(`/personagens/${id}`);
}

export function criarPersonagem(payload) {
  return requisitar('/personagens', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function atualizarPersonagem(id, payload) {
  return requisitar(`/personagens/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload)
  });
}

export function removerPersonagem(id) {
  return requisitar(`/personagens/${id}`, {
    method: 'DELETE'
  });
}
