PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS personagens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  classe TEXT NOT NULL,
  nivel INTEGER NOT NULL DEFAULT 1 CHECK (nivel >= 1),
  xp INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0),
  ouro INTEGER NOT NULL DEFAULT 0 CHECK (ouro >= 0),
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS missoes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  personagem_id INTEGER NOT NULL,
  titulo TEXT NOT NULL,
  foco TEXT NOT NULL CHECK (foco IN ('estudos', 'academia', 'nextlevel')),
  dificuldade TEXT NOT NULL CHECK (dificuldade IN ('facil', 'medio', 'dificil')),
  status TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'concluida', 'falhada')),
  recompensa_xp INTEGER NOT NULL DEFAULT 10 CHECK (recompensa_xp >= 0),
  recompensa_ouro INTEGER NOT NULL DEFAULT 5 CHECK (recompensa_ouro >= 0),
  criado_em TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (personagem_id) REFERENCES personagens(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_missoes_personagem_id ON missoes(personagem_id);
CREATE INDEX IF NOT EXISTS idx_missoes_status ON missoes(status);
CREATE INDEX IF NOT EXISTS idx_missoes_foco ON missoes(foco);