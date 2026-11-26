# Etapa 07 — Persistência e CRUD com Banco de Dados (NextLevel)

## 1. Escolha do Banco de Dados

Para a camada de persistência da API do **NextLevel**, foi escolhido o **SQLite** (banco de dados relacional embarcado), integrado ao Node.js através da biblioteca `better-sqlite3`.

### Justificativa da Escolha
- **Modelagem relacional e integridade referencial:** O domínio do NextLevel possui relações diretas entre entidades (um personagem possui múltiplas missões). O SQLite suporta chaves estrangeiras (`FOREIGN KEY`), restrições de domínio (`CHECK`, `NOT NULL`) e consultas com `JOIN` e índices.
- **Persistência real em disco:** Os dados são armazenados no arquivo binário `server/data/nextlevel.db` (com modo `WAL` habilitado), garantindo que todas as alterações permaneçam salvas mesmo após encerrar e reiniciar o servidor.
- **Simplicidade operacional e portabilidade:** Por não depender de um servidor de banco de dados externo em execução, o projeto pode ser clonado, inicializado e avaliado em qualquer máquina apenas com `npm install` e `npm start`.

---

## 2. Arquitetura e Desacoplamento

Para evitar acoplamento direto entre as rotas HTTP e o SQLite, o backend em `server/` foi estruturado em camadas independentes:

```text
server/
├── config/
│   └── database.js            # Conexão SQLite, PRAGMA foreign_keys = ON e execução do schema/seed
├── db/
│   ├── schema.sql             # Definição das tabelas, restrições (CHECK/FK) e índices
│   └── seed.sql               # Carga inicial idempotente para ambiente local
├── repositories/
│   ├── personagens.repo.js    # Queries SQL isoladas da entidade Personagens
│   └── missoes.repo.js        # Queries SQL isoladas da entidade Missões
├── services/
│   ├── app-error.js           # Classe AppError e tradução de erros do SQLite
│   ├── personagens.service.js # Validações e regras de negócio de Personagens
│   └── missoes.service.js     # Validações e regras de negócio de Missões
├── routes/
│   ├── personagens.routes.js  # Endpoints HTTP de /api/personagens
│   └── missoes.routes.js      # Endpoints HTTP de /api/missoes
└── server.js                  # Configuração do Express, rotas e middleware global de erros
```

Dessa forma, as rotas (`routes/`) conhecem apenas os serviços (`services/`), que por sua vez consomem os repositórios (`repositories/`). Caso o banco seja migrado futuramente para PostgreSQL ou MySQL, apenas `config/` e `repositories/` precisam ser adaptados.

---

## 3. Modelo do Banco de Dados

```text
+-----------------------------------+           +---------------------------------------+
|            personagens            |           |                missoes                |
+-----------------------------------+           +---------------------------------------+
| PK  id              INTEGER       | 1       N | PK  id               INTEGER          |
|     nome            TEXT NOT NULL |-----------< FK  personagem_id    INTEGER NOT NULL |
|     classe          TEXT NOT NULL |           |     titulo           TEXT NOT NULL    |
|     nivel           INTEGER       |           |     foco             TEXT NOT NULL    |
|     xp              INTEGER       |           |     dificuldade      TEXT NOT NULL    |
|     ouro            INTEGER       |           |     status           TEXT NOT NULL    |
|     criado_em       TEXT          |           |     recompensa_xp    INTEGER          |
+-----------------------------------+           |     recompensa_ouro  INTEGER          |
                                                |     criado_em        TEXT             |
                                                +---------------------------------------+
```

---

## 4. Descrição das Entidades

### `personagens`
Representa o perfil do jogador (herói) no sistema Dark RPG.

| Campo | Tipo | Restrições | Descrição |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Identificador único do personagem |
| `nome` | `TEXT` | `NOT NULL` | Nome do aventureiro |
| `classe` | `TEXT` | `NOT NULL` | Classe RPG (ex.: Guerreiro, Mago, Ladino) |
| `nivel` | `INTEGER` | `NOT NULL DEFAULT 1 CHECK (nivel >= 1)` | Nível atual do personagem |
| `xp` | `INTEGER` | `NOT NULL DEFAULT 0 CHECK (xp >= 0)` | Experiência acumulada |
| `ouro` | `INTEGER` | `NOT NULL DEFAULT 0 CHECK (ouro >= 0)` | Moedas de ouro acumuladas |
| `criado_em` | `TEXT` | `NOT NULL DEFAULT (datetime('now'))` | Data/hora de criação (UTC) |

### `missoes`
Representa os hábitos e missões vinculados a um personagem.

| Campo | Tipo | Restrições | Descrição |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Identificador único da missão |
| `personagem_id` | `INTEGER` | `NOT NULL`, `FK -> personagens(id)` | Personagem dono da missão |
| `titulo` | `TEXT` | `NOT NULL` | Título da missão (mínimo 3 caracteres) |
| `foco` | `TEXT` | `CHECK (foco IN ('estudos','academia','nextlevel'))` | Área de foco da missão |
| `dificuldade` | `TEXT` | `CHECK (dificuldade IN ('facil','medio','dificil'))` | Dificuldade da missão |
| `status` | `TEXT` | `DEFAULT 'pendente' CHECK (status IN ('pendente','concluida','falhada'))` | Estado atual da missão |
| `recompensa_xp` | `INTEGER` | `NOT NULL DEFAULT 10 CHECK (recompensa_xp >= 0)` | XP concedido ao concluir |
| `recompensa_ouro` | `INTEGER` | `NOT NULL DEFAULT 5 CHECK (recompensa_ouro >= 0)` | Ouro concedido ao concluir |
| `criado_em` | `TEXT` | `NOT NULL DEFAULT (datetime('now'))` | Data/hora de criação (UTC) |

---

## 5. Descrição dos Relacionamentos

- **`personagens` (1) : (N) `missoes`:** Um personagem pode possuir zero ou muitas missões, e cada missão pertence obrigatoriamente a um único personagem através da chave estrangeira `missoes.personagem_id -> personagens.id`.
- **Integridade referencial:** A diretiva `PRAGMA foreign_keys = ON` é ativada na inicialização da conexão em `server/config/database.js`. Ao remover um personagem, a cláusula `ON DELETE CASCADE` exclui automaticamente suas missões vinculadas, evitando registros órfãos.
- **Índices criados:** `idx_missoes_personagem_id`, `idx_missoes_status` e `idx_missoes_foco` para otimizar consultas filtradas e junções.

---

## 6. Validações e Tratamento de Erros de Persistência

- **Validação na camada de serviço (`services/`):** IDs numéricos inteiros positivos, tamanho mínimo de `titulo`, `nome` e `classe`, valores permitidos para `foco`, `dificuldade` e `status`, além da verificação prévia de existência de `personagem_id`.
- **Tradução de erros de banco (`services/app-error.js`):** Erros lançados pelo SQLite são interceptados e convertidos em respostas HTTP semânticas:
  - `SQLITE_CONSTRAINT_FOREIGNKEY` -> `400 Bad Request`
  - `SQLITE_CONSTRAINT_CHECK` / `SQLITE_CONSTRAINT_NOTNULL` -> `400 Bad Request`
  - `SQLITE_CONSTRAINT_UNIQUE` -> `409 Conflict`
  - Demais erros `SQLITE_*` -> `500 Internal Server Error` (sem expor detalhes internos da infraestrutura ao cliente).

---

## 7. Instruções para Criação e Execução do Banco

O banco de dados é criado e populado automaticamente na primeira inicialização da API:

1. Acesse a pasta do backend e instale as dependências:
   ```powershell
   cd server
   npm install
   ```
2. Inicie o servidor:
   ```powershell
   npm start
   ```
3. Ao subir, o módulo `server/config/database.js`:
   - cria a pasta `server/data/` e o arquivo `server/data/nextlevel.db`;
   - executa `server/db/schema.sql` (criação de tabelas, FKs e índices);
   - executa `server/db/seed.sql` (insere o personagem inicial e 3 missões apenas se as tabelas estiverem vazias).

---

## 8. Exemplos de Operações CRUD e Evidências

### 8.1. Leitura (`GET`) e Relacionamento 1:N
```powershell
Invoke-WebRequest -UseBasicParsing -Uri http://localhost:3000/api/personagens -Method GET
Invoke-WebRequest -UseBasicParsing -Uri http://localhost:3000/api/personagens/1 -Method GET
Invoke-WebRequest -UseBasicParsing -Uri http://localhost:3000/api/missoes -Method GET
```
![Listagem de personagens, relacionamento 1:N e missões](evidencias/etapa-07/01-get-personagens-missoes.png)

### 8.2. Criação (`POST`) e Atualização (`PATCH`)
```powershell
Invoke-WebRequest -UseBasicParsing -Uri http://localhost:3000/api/missoes -Method POST -ContentType "application/json" -Body '{"personagem_id":1,"titulo":"Estudar SQLite e Node","foco":"estudos","dificuldade":"medio"}'
Invoke-WebRequest -UseBasicParsing -Uri http://localhost:3000/api/missoes/4 -Method PATCH -ContentType "application/json" -Body '{"status":"concluida"}'
```
![Criação e atualização de missão](evidencias/etapa-07/02-post-patch-missao.png)

### 8.3. Validação e Integridade Referencial (Erro 404/400)
```powershell
try { Invoke-WebRequest -UseBasicParsing -Uri http://localhost:3000/api/missoes -Method POST -ContentType "application/json" -Body '{"personagem_id":999,"titulo":"Missao invalida","foco":"estudos","dificuldade":"facil"}' } catch { $_.Exception.Response.StatusCode.value__;$sr = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream());$sr.ReadToEnd() }
```
![Tratamento de erro de chave estrangeira e validação](evidencias/etapa-07/03-erro-validacao-fk.png)

### 8.4. Persistência Entre Reinicializações
Após encerrar o processo do servidor (`Ctrl + C`) e iniciá-lo novamente (`npm start`), a consulta à missão `4` confirma que os dados permanecem gravados no arquivo SQLite:
```powershell
Invoke-WebRequest -UseBasicParsing -Uri http://localhost:3000/api/missoes/4 -Method GET
```
![Persistência comprovada após reinicialização](evidencias/etapa-07/04-persistencia-apos-reinicio.png)

### 8.5. Exclusão (`DELETE`)
```powershell
Invoke-WebRequest -UseBasicParsing -Uri http://localhost:3000/api/missoes/4 -Method DELETE
```
![Exclusão de missão](evidencias/etapa-07/05-delete-missao.png)