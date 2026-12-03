# Controle Financeiro — Projeto Final (PTAS3 + PTAC4)

Henrique Dorazzi dos Reis e Rafael de Almeida Sousa Rodrigues

Aplicação de **controle financeiro pessoal**, dividida em duas partes:

| Pasta | O que é | Porta |
| --- | --- | --- |
| [`PTAS/`](./PTAS) | API Express + MongoDB (trabalho do PTAS3) | `3000` |
| [`PTAC/`](./PTAC) | Cliente React + Vite (trabalho do PTAC4), que consome a API | `5173` |

A documentação completa do cliente (rotas, campos, testes e a seção NoSQL vs SQL) está em [`PTAC/README.md`](./PTAC/README.md).

## Pré-requisitos

- Node.js 18 ou superior
- Docker (o MongoDB roda em um container criado automaticamente)
- Bash (Linux, macOS ou WSL/Git Bash no Windows), usado pelo script que sobe o MongoDB

## Como rodar tudo

### 1. API (`PTAS/`)

```bash
cd PTAS
cp .env.example .env     # credenciais do MongoDB de desenvolvimento
npm install
npm run dev              # sobe o container do MongoDB e depois a API
```

- O `npm run dev` executa antes o `scripts/iniciar-mongo.sh`, que cria (ou reaproveita) o container `mongo-controle-financeiro` e espera o banco responder.
- A API fica em `http://localhost:3000`. Teste em `http://localhost:3000/` (deve mostrar "API de Controle Financeiro no ar").
- O CORS já está liberado no `src/app.js` para `http://localhost:5173` (ou o valor de `FRONT_URL` no `.env`). **Não é preciso instalar o pacote `cors`.**
- Comandos úteis: `npm run db:stop` (para o MongoDB), `npm run db:logs` (logs) e `npm run db:reset` (apaga container e dados).

### 2. Cliente (`PTAC/`)

Em outro terminal:

```bash
cd PTAC
npm install
npm run dev
```

Abra `http://localhost:5173`, crie (ou escolha) um usuário e gerencie as categorias.

### 3. Testes e build do cliente

```bash
cd PTAC
npm test          # Vitest + React Testing Library
npm run build     # gera dist/
```

## Recursos da API

Todas as rotas abaixo (exceto `/usuarios`) exigem o header `x-user-id` com o id de um usuário existente.

| Recurso | Rotas |
| --- | --- |
| Usuários | `GET /usuarios`, `POST /usuarios` |
| Categorias | `GET /categorias`, `GET /categorias/:id`, `POST /categorias`, `PUT /categorias/:id`, `DELETE /categorias/:id` |
| Contas | `/contas` |
| Lançamentos | `/lancamentos` |
| Resumo | `/resumo` |

### Formato da API (diferenças em relação ao enunciado do PTAS3)

A API foi entregue com o seguinte contrato, e o cliente foi escrito para ele:

- Rotas **sem** o prefixo `/api/v1` (ex.: `/categorias`).
- Listas devolvidas como **array direto**, sem o envelope `{ data, meta }`.
- Erros no formato `{ "erro": "mensagem" }`, em vez de `{ type, message }`.
- O `id` é um **inteiro sequencial** gerado pela própria API; o `_id` (ObjectId) do MongoDB não é exposto na resposta.

O `api.js` do cliente aceita também o formato com envelope `{ data, meta }` e erros `{ message }`, então ele continua funcionando se a API for adaptada ao contrato do enunciado (use `VITE_API_PREFIX=/api/v1` no `.env` do cliente).
