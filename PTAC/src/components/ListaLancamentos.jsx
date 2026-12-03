import { getId } from '../utils/categorias.js'
import { formatarData, formatarValor } from '../utils/lancamentos.js'

export function ListaLancamentos({
    lancamentos,
    contas,
    categorias,
    carregando,
    erro,
    onTentarNovamente,
    onExcluir,
    ocupado,
}) {
    if (carregando) return <p className="mensagem">Carregando lançamentos…</p>

    if (erro) {
        return (
            <div className="mensagem erro" role="alert">
                <p>Erro: {erro}</p>
                <button type="button" onClick={onTentarNovamente}>Tentar novamente</button>
            </div>
        )
    }

    if (lancamentos.length === 0) return <p className="mensagem">Nenhum lançamento cadastrado ainda.</p>

    const nomeDe = (lista, id) => lista.find((i) => getId(i) === id)?.nome ?? `#${id}`

    return (
        <ul className="lista" aria-label="lista de lançamentos">
            {lancamentos.map((l) => {
                const receita = l.tipo === 'receita'
                return (
                    <li key={getId(l)} className="cartao" data-testid="cartao-lancamento">
                        <div className="cartao-topo">
                            <h3 className={receita ? 'valor-receita' : 'valor-despesa'}>
                                {receita ? '+' : '−'} {formatarValor(l.valor)}
                            </h3>
                            <span className={`selo selo-${l.tipo}`}>{receita ? 'Receita' : 'Despesa'}</span>
                        </div>
                        <p>{l.descricao || 'Sem descrição'}</p>
                        <p className="cartao-id">
                            {formatarData(l.data)} · {nomeDe(contas, l.contaId)} · {nomeDe(categorias, l.categoriaId)}
                        </p>
                        <div className="cartao-acoes">
                            <button type="button" className="perigo" onClick={() => onExcluir(l)} disabled={ocupado}>
                                Excluir
                            </button>
                        </div>
                    </li>
                )
            })}
        </ul>
    )
}