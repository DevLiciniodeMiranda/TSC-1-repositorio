# Etapa 08 — Aplicação com Framework Front-end (React)

**Projeto:** NextLevel (Rastreador de Hábitos Gamificado — Dark RPG)  
**Aluno:** João Pedro Fragoso de Almeida Licinio de Miranda  
**Stack Front-end:** React 19, Vite 6, Context API + `useReducer`, Fetch API e CSS3 modularizado  
**Stack Back-end consumida:** API REST própria (Node.js + Express + SQLite — Etapas 06 e 07)

---

## 1. Objetivo da Etapa

Nesta etapa, o front-end do **NextLevel** foi evoluído para uma Single Page Application (SPA) moderna em **React + Vite** no diretório `client/`, integrada diretamente à API REST própria (`server/`) com persistência em SQLite.

A aplicação entrega a jornada completa de CRUD exigida:

```text
consultar (GET /api/missoes)
   │
   ▼
visualizar (GET /api/missoes/:id)
   │
   ▼
criar (POST /api/missoes)
   │
   ▼
editar (PATCH /api/missoes/:id)
   │
   ▼
excluir (DELETE /api/missoes/:id)
```

Além da jornada completa de **Missões**, a interface também permite gerenciar **Personagens** (`GET`, `POST`, `PATCH`, `DELETE /api/personagens`), aproveitando o relacionamento `1:N` (`personagens -> missoes`) estruturado no banco SQLite na Etapa 07.

---

## 2. Como o React Organiza Componentes e Estado

### 2.1. Organização em Componentes e Reutilização

O **React** organiza a interface em uma **árvore hierárquica de componentes funcionais**, em que cada componente é uma função JavaScript que recebe dados de entrada (**props**) e retorna uma descrição declarativa da interface (**JSX**). Quando o estado ou as props mudam, o React reconcilia a árvore virtual (*Virtual DOM*) e atualiza apenas os nós necessários no DOM real.

No NextLevel, os componentes foram separados por responsabilidade em quatro camadas dentro de `client/src/components/`:

```text
client/
├── index.html
├── package.json
├── vite.config.js                   # Proxy /api -> http://localhost:3000
└── src/
    ├── main.jsx                     # Ponto de entrada (StrictMode + NextLevelProvider)
    ├── App.jsx                      # Orquestrador de abas, fluxos e modais
    ├── styles/
    │   └── global.css               # Identidade visual Dark RPG responsiva
    ├── services/
    │   └── api.js                   # Cliente HTTP (Fetch API + ApiError)
    ├── utils/
    │   └── formatters.js            # Constantes de domínio e formatadores puros
    ├── context/
    │   └── NextLevelContext.jsx     # Estado global (Context API + useReducer)
    └── components/
        ├── ui/                      # Componentes reutilizáveis de interface
        │   ├── Badge.jsx            # Etiquetas semânticas (status, foco, dificuldade, XP)
        │   ├── Button.jsx           # Botão reutilizável com variantes e estado loading
        │   ├── LoadingState.jsx     # Indicador acessível de carregamento
        │   ├── AlertBanner.jsx      # Banner de erros/sucesso com detalhes e retry
        │   └── ConfirmModal.jsx     # Modal genérico de confirmação de exclusão
        ├── layout/
        │   └── Header.jsx           # Cabeçalho, navegação e status ao vivo da API
        ├── missoes/
        │   ├── MissionSummary.jsx   # Cards de métricas (total, pendentes, concluídas, XP)
        │   ├── MissionFilters.jsx   # Busca e filtros (status, foco, personagem)
        │   ├── MissionList.jsx      # Lista com estados de loading, vazio e renderização
        │   ├── MissionCard.jsx      # Card individual de missão com ações rápidas
        │   ├── MissionDetailModal.jsx # Consulta detalhada via GET /api/missoes/:id
        │   └── MissionFormModal.jsx # Formulário reutilizado para Criar e Editar
        └── personagens/
            ├── CharacterSidebar.jsx # Ficha lateral do herói (nível, barra de XP, ouro)
            ├── CharacterPanel.jsx   # Listagem e gestão de personagens
            └── CharacterFormModal.jsx # Formulário reutilizado para Criar/Editar herói
```

**Destaques de reutilização:**
- `Badge`, `Button`, `LoadingState`, `AlertBanner` e `ConfirmModal` são reutilizados em múltiplas telas e modais com comportamento controlado por props.
- `MissionFormModal` e `CharacterFormModal` atendem tanto a **criação** quanto a **edição** (detectando o modo pela presença da prop `missaoEdicao` / `personagemEdicao`).
- `MissionCard` encapsula o layout e as ações de cada item listado por `MissionList`.

### 2.2. Gerenciamento de Estado e Fluxo de Dados

O React adota **fluxo unidirecional de dados** (*one-way data flow*): dados descem dos componentes pais para os filhos via **props**, e eventos/intenções sobem dos filhos para os pais via funções de **callback** (`onVisualizar`, `onEditar`, `onExcluir`, `onFilterChange`, `onSubmit`).

Para equilibrar simplicidade e clareza arquitetural, o estado do NextLevel foi dividido em **dois níveis**:

1. **Estado Global (`NextLevelContext.jsx` com `Context API` + `useReducer`):**
   - Armazena os dados compartilhados por vários ramos da interface: `personagens`, `personagemAtivoId`, `missoes`, `filtros`, `apiStatus`, `carregandoInicial`, `carregandoMissoes`, `erro` e `notificacao`.
   - O `useReducer` centraliza as transições previsíveis de estado (ex.: `INICIAR_CARREGAMENTO_MISSOES`, `DEFINIR_MISSOES`, `DEFINIR_ERRO`, `ATUALIZAR_FILTROS`).
   - O hook customizado `useNextLevel()` expõe o estado e as ações assíncronas (`criarNovaMissao`, `editarMissao`, `alternarStatusMissao`, `excluirMissao`, etc.) sem necessidade de *prop drilling* excessivo.
   - Após cada operação de CRUD bem-sucedida (`POST`, `PATCH` ou `DELETE`), o contexto ressincroniza a lista com a API, atualizando automaticamente os cards, os contadores de resumo (`MissionSummary`) e a barra de XP do personagem (`CharacterSidebar`).

2. **Estado Local (`useState` e `useEffect`):**
   - Mantém estados restritos ao ciclo de vida de cada componente, como os campos controlados dos formulários (`MissionFormModal`, `CharacterFormModal`), o controle de abertura dos modais em `App.jsx` e o carregamento individual do modal `MissionDetailModal` (que executa `GET /api/missoes/:id` dentro de um `useEffect` com flag de cancelamento para evitar *race conditions*).

```text
NextLevelProvider (Context API + useReducer)
   │  estado global: missoes, personagens, filtros, loading, erro
   ▼
  App (coordena abas e modais)
   ├── Header                ── props: abaAtiva, apiStatus | callbacks: onMudarAba, onAbrirNovaMissao
   ├── CharacterSidebar      ── props: personagemAtivo, missoes | callbacks: onFiltrarPorPersonagem
   ├── MissionSummary        ── props: missoesFiltradas (métricas derivadas)
   ├── MissionFilters        ── props: filtros, personagens | callbacks: onFilterChange, onClear
   ├── MissionList           ── props: missoesFiltradas, carregando
   │     └── MissionCard     ── props: missao | callbacks: onVisualizar, onEditar, onExcluir, onAlternarStatus
   ├── MissionDetailModal    ── estado local + useEffect -> GET /api/missoes/:id
   ├── MissionFormModal      ── estado local controlado -> POST / PATCH /api/missoes
   └── ConfirmModal          ── confirmação reutilizável -> DELETE /api/missoes/:id
```

---

## 3. Integração com a API Própria e Tratamento de Estados

O módulo `client/src/services/api.js` encapsula todas as requisições HTTP via `fetch` usando o proxy do Vite (`/api` → `http://localhost:3000`, configurável por `VITE_API_URL`):

| Operação na Jornada | Função em `services/api.js` | Endpoint da API Própria | Efeito na Interface |
| :--- | :--- | :--- | :--- |
| Verificação de saúde | `verificarSaudeApi()` | `GET /api/health` | Atualiza badge `API Online (SQLite)` / `API Offline` |
| **Consultar** | `listarMissoes(filtros)` | `GET /api/missoes?status=&foco=&personagem_id=` | Exibe spinner, popula `MissionList` e recalcula `MissionSummary` |
| **Visualizar** | `buscarMissaoPorId(id)` | `GET /api/missoes/:id` | Abre `MissionDetailModal` com dados completos do SQLite |
| **Criar** | `criarMissao(payload)` | `POST /api/missoes` | Valida campos, cria no SQLite, fecha modal, atualiza lista e exibe banner de sucesso |
| **Editar** | `atualizarMissao(id, payload)` | `PATCH /api/missoes/:id` | Atualiza título, foco, dificuldade (recompensas) e status, refletindo imediatamente no XP e na lista |
| **Excluir** | `removerMissao(id)` | `DELETE /api/missoes/:id` | Solicita confirmação em `ConfirmModal`, remove do SQLite e atualiza a lista |

**Tratamento de carregamento e erros:**
- **Carregamento:** `LoadingState` exibido na carga inicial, ao recarregar/filtrar a lista e ao abrir os detalhes da missão; botões desabilitados com spinner (`Salvando...`, `Processando...`) durante mutações para evitar envios duplicados.
- **Erros:** a classe `ApiError` captura tanto falhas de rede (servidor offline, exibindo alerta com botão **Tentar novamente**) quanto erros HTTP semânticos (`400`, `404`, `500`), exibindo `erro.mensagem` e a lista `erro.detalhes` retornada pelo back-end, além de validação imediata no formulário antes do envio.

---

## 4. Como Executar o Projeto (Back-end + Front-end)

### Pré-requisitos
- Node.js 18+ e npm instalados.

### Passo 1 — Iniciar a API REST (SQLite)
```powershell
cd server
npm install
npm start
```
A API ficará disponível em `http://localhost:3000` (`GET /api/health`).

### Passo 2 — Iniciar o Front-end React (Vite)
Em um segundo terminal:
```powershell
cd client
npm install
npm run dev
```
Acesse no navegador: `http://localhost:5173` (o Vite encaminha automaticamente todas as chamadas `/api/*` para `http://localhost:3000`).

### Build de produção
```powershell
cd client
npm run build
```

---

## 5. Evidências da Jornada Completa (CRUD Real na API)

### 5.1. Consultar — Listagem Inicial e Filtros (`GET /api/missoes`)
![Consulta de missões e painel do herói](evidencias/etapa-08/01-consulta-lista-missoes.png)

### 5.2. Visualizar — Modal de Detalhes (`GET /api/missoes/:id`)
![Visualização detalhada da missão #2](evidencias/etapa-08/02-visualizar-detalhes-missao.png)

### 5.3. Tratamento de Erros — Validação de Formulário
![Validação de título inválido no formulário](evidencias/etapa-08/03-formulario-validacao-erro.png)

### 5.4. Criar — Nova Missão e Atualização Imediata da Interface (`POST /api/missoes`)
![Criação da missão #5 e atualização dos contadores](evidencias/etapa-08/04-criar-missao-atualizacao.png)

### 5.5. Editar — Alteração de Título e Status com Recálculo de XP (`PATCH /api/missoes/:id`)
![Edição da missão #5 para concluída atualizando XP e resumo](evidencias/etapa-08/05-editar-missao-atualizacao.png)

### 5.6. Excluir — Modal de Confirmação e Atualização Pós-Exclusão (`DELETE /api/missoes/:id`)
![Confirmação de exclusão da missão](evidencias/etapa-08/06-excluir-missao-confirmacao.png)

![Lista atualizada após exclusão](evidencias/etapa-08/07-pos-exclusao-lista-atualizada.png)
