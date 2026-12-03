# Controle Financeiro — Categorias (PTAC4)

**Tema:** controle financeiro pessoal. O app consome a API Express do PTAS3 para cadastrar, listar, editar e excluir **categorias** de receitas e despesas (com limite de gasto em % da receita do mês).

**Opção de API usada:** **A** — API Express própria do PTAS3 (pasta `PTAS/` deste repositório).

## Rotas e campos usados

Base URL: `http://localhost:3000` (configurável em `.env` com `VITE_API_URL` e `VITE_API_PREFIX`).

Todas as rotas de categorias exigem o header `x-user-id` (o app envia o usuário escolhido no topo da tela).

| Ação | Método e rota | Corpo |
| --- | --- | --- |
| Listar | `GET /categorias` | — |
| Cadastrar | `POST /categorias` | `{ nome, tipo, limitePercentual? }` |
| Editar | `PUT /categorias/:id` | `{ nome, limitePercentual }` (`null` remove o limite) |
| Excluir | `DELETE /categorias/:id` | — |
| Listar usuários | `GET /usuarios` | — |
| Criar usuário | `POST /usuarios` | `{ nome, email }` |

| Campo | Tipo | Observação |
| --- | --- | --- |
| `id` / `_id` | número ou string | o app usa `_id ?? id` |
| `nome` | string | obrigatório |
| `tipo` | `"receita"` ou `"despesa"` | obrigatório; não muda na edição |
| `limitePercentual` | número 1–100 ou `null` | só para despesas |

O `api.js` aceita listas como array direto **ou** no envelope `{ data, meta }`, e erros como `{ message }` ou `{ erro }`.

## Como rodar

### 1. API (pasta `PTAS/`)

Precisa de Node 18+ e Docker. Os passos completos estão no [README da raiz](../README.md); em resumo:

```bash
cd PTAS
cp .env.example .env
npm install
npm run dev     # sobe o MongoDB (Docker) e a API em http://localhost:3000
```

O CORS para `http://localhost:5173` já está configurado no `PTAS/src/app.js`, sem precisar instalar nada extra.

### 2. Cliente (pasta `PTAC/`)

```bash
cd PTAC
npm install
npm run dev
```

Abra http://localhost:5173, crie (ou escolha) um usuário e gerencie as categorias.

Se a API usar o prefixo `/api/v1`, crie `PTAC/.env` com `VITE_API_PREFIX=/api/v1`.

## Como rodar os testes

```bash
npm test
```

- `src/utils/categorias.test.js`: funções puras (busca, validação com `toThrow`, payload, formatação).
- `src/api.test.js`: helper de API com `fetch` simulado.
- `src/components/componentes.test.jsx`: componentes com React Testing Library (sem chamar a API).

`npm run build` gera a versão de produção em `dist/`.

## Estrutura

```
src/
  api.js                  único lugar com fetch (apiGet/apiPost/apiPut/apiDelete, baseUrl, erros)
  utils/categorias.js     funções puras (filtrar, validar, montar payload)
  components/             CategoriaCard, CategoriaForm, ListaCategorias, Busca, UsuarioBar
  App.jsx                 estado, efeitos e CRUD
```

## NoSQL vs SQL

Documento real devolvido pela minha API (`GET /categorias`, aba Network → Response do navegador):

```json
{
  "id": 1,
  "usuarioId": 1,
  "nome": "Lazer",
  "tipo": "despesa",
  "limitePercentual": 10
}
```

No MongoDB, um **documento** é um registro em formato JSON (como o acima), cujos campos podem variar de um documento para outro, e uma **coleção** é o conjunto de documentos do mesmo tipo, como a coleção `categorias`, equivalente a uma tabela no SQL, mas sem esquema rígido.

O MongoDB gera para cada documento um `_id` do tipo `ObjectId`, com 24 caracteres hexadecimais (ex.: `672a1f9c8e4b3d2a1c0b9e77`). No SQL (e no JSONPlaceholder) o `id` costuma ser um inteiro sequencial (`1`, `2`, `3`…) criado pelo banco.

**Na minha API**, o banco é MongoDB, mas o model remove o `_id` da resposta (`projection: { _id: 0 }`) e cada documento guarda um campo `id` numérico próprio, calculado como "maior id existente + 1". Por isso o JSON acima mostra `"id": 1` e não um `_id` de 24 hex: o `_id` continua existindo dentro do MongoDB, mas não chega ao cliente. Como outra API poderia devolver `_id` ou `id`, o app usa `key={_id ?? id}` e trata o id como valor opaco, sem fazer contas com ele.
