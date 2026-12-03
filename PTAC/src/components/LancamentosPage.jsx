import { useEffect, useState } from 'react'
import { apiDelete, apiGet, apiPost, extrairItem, extrairLista } from '../api.js'
import { getId } from '../utils/categorias.js'
import { ordenarLancamentos } from '../utils/lancamentos.js'
import { ContaForm } from './ContaForm.jsx'
import { LancamentoForm } from './LancamentoForm.jsx'
import { ResumoSaldo } from './ResumoSaldo.jsx'
import { ListaLancamentos } from './ListaLancamentos.jsx'

// Tela de lançamentos: carrega contas, categorias e lançamentos do usuário atual.
export function LancamentosPage({ usuarioId }) {
    const [contas, setContas] = useState([])
    const [categorias, setCategorias] = useState([])
    const [lancamentos, setLancamentos] = useState([])
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState('')
    const [tentativa, setTentativa] = useState(0)
    const [salvando, setSalvando] = useState(false)
    const [erroForm, setErroForm] = useState('')
    const [aviso, setAviso] = useState('')

    useEffect(() => {
        const controller = new AbortController()
        const opcoes = { signal: controller.signal }
        async function carregar() {
            setCarregando(true)
            setErro('')
            try {
                const [c, cat, l] = await Promise.all([
                    apiGet('/contas', opcoes),
                    apiGet('/categorias', opcoes),
                    apiGet('/lancamentos', opcoes),
                ])
                setContas(extrairLista(c))
                setCategorias(extrairLista(cat))
                setLancamentos(extrairLista(l))
            } catch (e) {
                if (e.name === 'AbortError') return
                setErro(e.message)
            } finally {
                if (!controller.signal.aborted) setCarregando(false)
            }
        }
        carregar()
        return () => controller.abort()
    }, [usuarioId, tentativa])

    async function salvarConta(dados) {
        setSalvando(true)
        setErroForm('')
        setAviso('')
        try {
            const criada = extrairItem(await apiPost('/contas', dados))
            setContas((lista) => [...lista, criada])
            setAviso('Conta criada.')
            return true
        } catch (e) {
            setErroForm(e.message)
            return false
        } finally {
            setSalvando(false)
        }
    }

    async function salvarLancamento(payload) {
        setSalvando(true)
        setErroForm('')
        setAviso('')
        try {
            const criado = extrairItem(await apiPost('/lancamentos', payload))
            setLancamentos((lista) => [...lista, criado])
            setAviso('Lançamento cadastrado.')
            return true
        } catch (e) {
            // ex.: "Não há receita registrada neste mês", limite da categoria excedido
            setErroForm(e.message)
            return false
        } finally {
            setSalvando(false)
        }
    }

    async function excluir(lancamento) {
        if (!window.confirm('Excluir este lançamento?')) return
        setSalvando(true)
        setErroForm('')
        setAviso('')
        try {
            const id = getId(lancamento)
            await apiDelete(`/lancamentos/${id}`)
            setLancamentos((lista) => lista.filter((l) => getId(l) !== id))
            setAviso('Lançamento excluído.')
        } catch (e) {
            setErroForm(e.message)
        } finally {
            setSalvando(false)
        }
    }

    return (
        <>
            {!carregando && !erro && <ResumoSaldo contas={contas} lancamentos={lancamentos} />}
            <main className="conteudo">
                <section className="regiao-form regiao-coluna">
                    <ContaForm onSubmit={salvarConta} salvando={salvando} />
                    <LancamentoForm
                        contas={contas}
                        categorias={categorias}
                        onSubmit={salvarLancamento}
                        salvando={salvando}
                        erroApi={erroForm}
                    />
                </section>

                <section className="regiao-lista">
                    <h2>Lançamentos</h2>
                    {aviso && <p className="mensagem sucesso" role="status">{aviso}</p>}
                    <ListaLancamentos
                        lancamentos={ordenarLancamentos(lancamentos)}
                        contas={contas}
                        categorias={categorias}
                        carregando={carregando}
                        erro={erro}
                        onTentarNovamente={() => setTentativa((n) => n + 1)}
                        onExcluir={excluir}
                        ocupado={salvando}
                    />
                </section>
            </main>
        </>
    )
}