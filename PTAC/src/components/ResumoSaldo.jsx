import { getId } from '../utils/categorias.js'
import { calcularSaldos, formatarValor } from '../utils/lancamentos.js'

// Mostra quanto há em cada conta/cartão agora: saldo inicial + ganhos - despesas.
export function ResumoSaldo({ contas, lancamentos }) {
    if (contas.length === 0) {
        return (
            <section className="saldo-painel" aria-label="saldo">
                <p className="mensagem">Crie uma conta para ver quanto você tem disponível.</p>
            </section>
        )
    }

    const { porConta, total } = calcularSaldos(contas, lancamentos)

    return (
        <section className="saldo-painel" aria-label="saldo">
            <div className="saldo-total">
                <span className="saldo-rotulo">Saldo atual (todas as contas)</span>
                <strong className={total.saldo < 0 ? 'saldo-valor negativo' : 'saldo-valor'} data-testid="saldo-total">
                    {formatarValor(total.saldo)}
                </strong>
                <span className="saldo-detalhe">
                    <span className="valor-receita">Ganhos {formatarValor(total.receitas)}</span>
                    {' · '}
                    <span className="valor-despesa">Despesas {formatarValor(total.despesas)}</span>
                </span>
            </div>

            <ul className="saldo-contas" aria-label="saldo por conta">
                {porConta.map(({ conta, receitas, despesas, saldo }) => (
                    <li key={getId(conta)} className="saldo-conta">
                        <span className="saldo-rotulo">{conta.nome}</span>
                        <strong className={saldo < 0 ? 'saldo-valor negativo' : 'saldo-valor'}>{formatarValor(saldo)}</strong>
                        <span className="saldo-detalhe">
                            + {formatarValor(receitas)} · − {formatarValor(despesas)}
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    )
}