import { useState } from 'react'
import { getId } from '../utils/categorias.js'
import { hoje, validarLancamento } from '../utils/lancamentos.js'

const vazio = () => ({ tipo: 'despesa', contaId: '', categoriaId: '', valor: '', data: hoje(), descricao: '' })

// onSubmit(payload) deve devolver uma Promise<boolean> (true = salvou com sucesso).
export function LancamentoForm({ contas = [], categorias = [], onSubmit, salvando = false, erroApi = '' }) {
  const [campos, setCampos] = useState(vazio)
  const [erroForm, setErroForm] = useState('')

  // A API exige que o tipo do lançamento seja igual ao tipo da categoria.
  const categoriasDoTipo = categorias.filter((c) => c.tipo === campos.tipo)

  function alterar(evento) {
    const { name, value } = evento.target
    setCampos((atual) => {
      const novo = { ...atual, [name]: value }
      if (name === 'tipo') novo.categoriaId = '' // a categoria escolhida pode não ser do novo tipo
      return novo
    })
  }

  async function enviar(evento) {
    evento.preventDefault()
    setErroForm('')
    let dados
    try {
      dados = validarLancamento(campos)
    } catch (erro) {
      setErroForm(erro.message) // mostra a mensagem e NÃO chama a API
      return
    }
    const ok = await onSubmit(dados)
    if (ok) setCampos((atual) => ({ ...vazio(), tipo: atual.tipo, contaId: atual.contaId, data: atual.data }))
  }

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      <h2>Novo lançamento</h2>

      <label>
        Tipo
        <select name="tipo" value={campos.tipo} onChange={alterar} disabled={salvando}>
          <option value="despesa">Despesa</option>
          <option value="receita">Receita</option>
        </select>
      </label>

      <label>
        Valor (R$)
        <input
          name="valor"
          value={campos.valor}
          onChange={alterar}
          placeholder="Ex.: 49,90"
          inputMode="decimal"
          disabled={salvando}
        />
      </label>

      <label>
        Data
        <input name="data" type="date" value={campos.data} onChange={alterar} disabled={salvando} />
      </label>

      <label>
        Conta
        <select name="contaId" value={campos.contaId} onChange={alterar} disabled={salvando}>
          <option value="">{contas.length === 0 ? 'Crie uma conta primeiro' : 'Selecione a conta'}</option>
          {contas.map((c) => (
            <option key={getId(c)} value={String(getId(c))}>{c.nome}</option>
          ))}
        </select>
      </label>

      <label>
        Categoria
        <select name="categoriaId" value={campos.categoriaId} onChange={alterar} disabled={salvando}>
          <option value="">
            {categoriasDoTipo.length === 0 ? `Nenhuma categoria de ${campos.tipo}` : 'Selecione a categoria'}
          </option>
          {categoriasDoTipo.map((c) => (
            <option key={getId(c)} value={String(getId(c))}>{c.nome}</option>
          ))}
        </select>
      </label>

      <label>
        Descrição
        <input
          name="descricao"
          value={campos.descricao}
          onChange={alterar}
          placeholder="Opcional"
          disabled={salvando}
        />
      </label>

      {campos.tipo === 'despesa' && (
        <p className="mensagem">Despesas exigem uma receita registrada no mesmo mês.</p>
      )}

      {erroForm && <p className="mensagem erro" role="alert">{erroForm}</p>}
      {erroApi && <p className="mensagem erro" role="alert">{erroApi}</p>}

      <div className="formulario-acoes">
        <button type="submit" disabled={salvando}>
          {salvando ? 'Salvando…' : 'Cadastrar'}
        </button>
      </div>
    </form>
  )
}