// Funções puras do recurso "lançamentos" e "contas" (testáveis sem React nem rede).

export const TIPOS_LANCAMENTO = ['despesa', 'receita']

// Aceita "1234.56", "1234,56" e "1.234,56". Devolve NaN se não for número.
export function parseValor(texto) {
  let t = String(texto ?? '').trim().replace(/^R\$\s*/, '')
  if (t === '') return NaN
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.')
  return Number(t)
}

// Data de hoje no formato AAAA-MM-DD (o que o <input type="date"> e a API usam).
export function hoje() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function dataValida(texto) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false
  const [a, m, d] = texto.split('-').map(Number)
  const dt = new Date(a, m - 1, d)
  return dt.getFullYear() === a && dt.getMonth() === m - 1 && dt.getDate() === d
}

// Valida e normaliza os dados do formulário. Lança Error se inválido.
export function validarLancamento({ tipo, contaId, categoriaId, valor, data, descricao }) {
  if (!TIPOS_LANCAMENTO.includes(tipo)) throw new Error('Escolha o tipo: receita ou despesa.')
  if (contaId === '' || contaId === null || contaId === undefined) throw new Error('Escolha a conta.')
  if (categoriaId === '' || categoriaId === null || categoriaId === undefined) {
    throw new Error('Escolha a categoria.')
  }
  const numero = parseValor(valor)
  if (!Number.isFinite(numero) || numero <= 0) throw new Error('Informe um valor maior que zero.')
  if (!dataValida(String(data ?? ''))) throw new Error('Informe uma data válida.')
  return {
    contaId: Number(contaId),
    categoriaId: Number(categoriaId),
    tipo,
    valor: Math.round(numero * 100) / 100,
    data,
    descricao: String(descricao ?? '').trim(),
  }
}

export function validarConta({ nome, saldoInicial }) {
  const nomeLimpo = String(nome ?? '').trim()
  if (!nomeLimpo) throw new Error('Informe o nome da conta.')
  const texto = String(saldoInicial ?? '').trim()
  let saldo = 0
  if (texto !== '') {
    saldo = parseValor(texto)
    if (!Number.isFinite(saldo)) throw new Error('O saldo inicial deve ser um número.')
  }
  return { nome: nomeLimpo, saldoInicial: saldo }
}

export function formatarValor(valor) {
  return Number(valor ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

// "2026-12-03" -> "03/12/2026"
export function formatarData(data) {
  const [a, m, d] = String(data ?? '').split('-')
  return a && m && d ? `${d}/${m}/${a}` : String(data ?? '')
}

// Mais recentes primeiro (desempata pelo id).
export function ordenarLancamentos(lista) {
  return [...lista].sort((a, b) => {
    if (a.data !== b.data) return a.data < b.data ? 1 : -1
    return (b.id ?? 0) - (a.id ?? 0)
  })
}

export function calcularSaldos(contas, lancamentos) {
  const centavos = (n) => Math.round(Number(n ?? 0) * 100)
  let totalReceitas = 0
  let totalDespesas = 0
  let totalSaldo = 0

  const porConta = contas.map((conta) => {
    const id = conta._id ?? conta.id
    let receitas = 0
    let despesas = 0
    for (const l of lancamentos) {
      if (l.contaId !== id) continue
      if (l.tipo === 'receita') receitas += centavos(l.valor)
      else despesas += centavos(l.valor)
    }
    const saldo = centavos(conta.saldoInicial) + receitas - despesas
    totalReceitas += receitas
    totalDespesas += despesas
    totalSaldo += saldo
    return { conta, receitas: receitas / 100, despesas: despesas / 100, saldo: saldo / 100 }
  })

  return {
    porConta,
    total: { receitas: totalReceitas / 100, despesas: totalDespesas / 100, saldo: totalSaldo / 100 },
  }
}