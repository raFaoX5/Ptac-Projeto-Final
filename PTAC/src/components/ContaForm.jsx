import { useState } from 'react'
import { validarConta } from '../utils/lancamentos.js'

const VAZIO = { nome: '', saldoInicial: '' }

// onSubmit(dados) deve devolver uma Promise<boolean>.
export function ContaForm({ onSubmit, salvando = false }) {
  const [campos, setCampos] = useState(VAZIO)
  const [erroForm, setErroForm] = useState('')

  function alterar(evento) {
    const { name, value } = evento.target
    setCampos((atual) => ({ ...atual, [name]: value }))
  }

  async function enviar(evento) {
    evento.preventDefault()
    setErroForm('')
    let dados
    try {
      dados = validarConta(campos)
    } catch (erro) {
      setErroForm(erro.message)
      return
    }
    const ok = await onSubmit(dados)
    if (ok) setCampos(VAZIO)
  }

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      <h2>Nova conta</h2>

      <label>
        Nome da conta
        <input
          name="nome"
          value={campos.nome}
          onChange={alterar}
          placeholder="Ex.: Carteira, Nubank"
          disabled={salvando}
        />
      </label>

      <label>
        Saldo inicial (R$)
        <input
          name="saldoInicial"
          value={campos.saldoInicial}
          onChange={alterar}
          placeholder="Opcional, ex.: 150,00"
          inputMode="decimal"
          disabled={salvando}
        />
      </label>

      {erroForm && <p className="mensagem erro" role="alert">{erroForm}</p>}

      <div className="formulario-acoes">
        <button type="submit" className="secundario" disabled={salvando}>
          Criar conta
        </button>
      </div>
    </form>
  )
}