import { getDatabase } from '../config/database.js';

export function findAllPersonagens() {
  const db = getDatabase();
  return db.prepare(`
    SELECT id, nome, classe, nivel, xp, ouro, criado_em
    FROM personagens
    ORDER BY id ASC
  `).all();
}

export function findPersonagemById(id) {
  const db = getDatabase();
  return db.prepare(`
    SELECT id, nome, classe, nivel, xp, ouro, criado_em
    FROM personagens
    WHERE id = ?
  `).get(id);
}

export function createPersonagem({ nome, classe }) {
  const db = getDatabase();
  const stmt = db.prepare(`
    INSERT INTO personagens (nome, classe, nivel, xp, ouro)
    VALUES (?, ?, 1, 0, 0)
  `);
  const info = stmt.run(nome, classe);
  return findPersonagemById(info.lastInsertRowid);
}

export function updatePersonagemById(id, campos) {
  const db = getDatabase();
  const colunas = [];
  const valores = [];

  for (const [chave, valor] of Object.entries(campos)) {
    colunas.push(`${chave} = ?`);
    valores.push(valor);
  }

  if (colunas.length === 0) {
    return findPersonagemById(id);
  }

  valores.push(id);
  const stmt = db.prepare(`
    UPDATE personagens
    SET ${colunas.join(', ')}
    WHERE id = ?
  `);
  const info = stmt.run(...valores);
  if (info.changes === 0) return null;
  return findPersonagemById(id);
}

export function deletePersonagemById(id) {
  const db = getDatabase();
  const existente = findPersonagemById(id);
  if (!existente) return null;

  db.prepare('DELETE FROM personagens WHERE id = ?').run(id);
  return existente;
}