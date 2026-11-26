INSERT INTO personagens (nome, classe, nivel, xp, ouro)
SELECT 'Kaelen do Abismo', 'Guerreiro', 2, 120, 45
WHERE NOT EXISTS (SELECT 1 FROM personagens);

INSERT INTO missoes (personagem_id, titulo, foco, dificuldade, status, recompensa_xp, recompensa_ouro)
SELECT 1, 'Derrotar o Bug do CSS', 'estudos', 'medio', 'concluida', 25, 15
WHERE NOT EXISTS (SELECT 1 FROM missoes);

INSERT INTO missoes (personagem_id, titulo, foco, dificuldade, status, recompensa_xp, recompensa_ouro)
SELECT 1, 'Ler 10 páginas do grimório', 'estudos', 'facil', 'pendente', 15, 10
WHERE (SELECT COUNT(*) FROM missoes) = 1;

INSERT INTO missoes (personagem_id, titulo, foco, dificuldade, status, recompensa_xp, recompensa_ouro)
SELECT 1, 'Treino de Força (Academia)', 'academia', 'dificil', 'pendente', 40, 25
WHERE (SELECT COUNT(*) FROM missoes) = 2;