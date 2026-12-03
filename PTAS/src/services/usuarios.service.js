import * as usuariosModel from '../models/usuarios.model.js';
import { ErroNegocio } from '../utils/erros.js';
import * as lancamentosModel from '../models/lancamentos.model.js';
import * as contasModel from '../models/contas.model.js';
import * as categoriasModel from '../models/categorias.model.js';
export async function criar({ nome, email }) {
    if (!nome || !email) {
        throw new ErroNegocio('nome e email são obrigatórios');
    }
    return usuariosModel.inserir({ nome, email });
}
export async function listar() {
    return usuariosModel.buscarTodas();
}
export async function buscarPorId(id) {
    const usuario = await usuariosModel.buscarPorId(id);
    if (!usuario) {
        throw new ErroNegocio('Usuário não encontrado', 'naoEncontrado');
    }
    return usuario;
}

export async function remover(id) {
    const usuario = await buscarPorId(id);
    await lancamentosModel.removerDoUsuario(usuario.id);
    await contasModel.removerDoUsuario(usuario.id);
    await categoriasModel.removerDoUsuario(usuario.id);
    await usuariosModel.remover(usuario.id);
}