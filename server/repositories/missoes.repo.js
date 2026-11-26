import { getDatabase } from '../config/database.js';

export function findAllMissoes({ status, foco, personagemId } = {}) {
  const db = getDatabase();
  const filtros = [];
  const params = [];

  if (status) {
    filtros.push('m.status = ?');
    params.push(status);
  }

  if (foco) {
    filtros.push('m.foco = ?');
    params.push(foco);
  }

  if (personagemId !== undefined) {
    filtros.push('m.personagem_id = ?');
    params.push(personagemId);
  }

  const whereClause = filtros.length > 0 ? `WHERE ${filtros.join(' AND ')}` : '';

  return db.prepare(`
    SELECT
      m.id,
      m.personagem_id,
      p.nome AS personagem_nome,
      m.titulo,
      m.foco,
      m.dificuldade,
      m.status,
      m.recompensa_xp,
      m.recompensa_ouro,
      m.criado_em
    FROM missoes m
    INNER JOIN personagens p ON p.id = m.personagem_id
    ${whereClause}
    ORDER BY m.id ASC
  `).all(...params);
}

export function findMissaoById(id) {
  const db = getDatabase();
  return db.prepare(`
    SELECT
      m.id,
      m.personagem_id,
      p.nome AS personagem_nome,
      m.titulo,
      m.foco,
      m.dificuldade,
      m.status,
      m.recompensa_xp,
      m.recompensa_ouro,
      m.criado_em
    FROM missoes m
    INNER JOIN personagens p ON p.id = m.personagem_id
    WHERE m.id = ?
  `).get(id);
}

export function createMissao({ personagemId, titulo, foco, dificuldade, status, recompensaXp, recompensaOuro }) {
  const db = getDatabase();
  const stmt = db.prepare(`
    INSERT INTO missoes (
      personagem_id, titulo, foco, dificuldade, status, recompensa_xp, recompensa_ouro
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const info = stmt.run(
    personagemId,
    titulo,
    foco,
    dificuldade,
    status,
    recompensaXp,
    recompensaOuro
  );
  return findMissaoById(info.lastInsertRowid);
}

export function updateMissaoById(id, campos) {
  const db = getDatabase();
  const colunas = [];
  const valores = [];

  for (const [chave, valor] of Object.entries(campos)) {
    colunas.push(`${chave} = ?`);
    valores.push(valor);
  }

  if (colunas.length === 0) {
    return findMissaoById(id);
  }

  valores.push(id);
  const stmt = db.prepare(`
    UPDATE missoes
    SET ${colunas.join(', ')}
    WHERE id = ?
  `);
  const info = stmt.run(...valores);
  if (info.changes === 0) return null;
  return findMissaoById(id);
}

export function deleteMissaoById(id) {
  const db = getDatabase();
  const existente = findMissaoById(id);
  if (!existente) return null;

  db.prepare('DELETE FROM missoes WHERE id = ?').run(id);
  return existente;
}