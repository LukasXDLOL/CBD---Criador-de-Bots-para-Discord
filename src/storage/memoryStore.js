// memoryStore

class MemoryStore {
  constructor() {
    this.dados = new Map();
    this.variaveis = new Map();
  }

  // Salvar dados
  salvar(chave, valor) {
    this.dados.set(chave, valor);
    return true;
  }

  // Carregar dados
  carregar(chave) {
    return this.dados.get(chave) || null;
  }

  // Deletar dados
  deletar(chave) {
    return this.dados.delete(chave);
  }

  // Verificar se existe
  existe(chave) {
    return this.dados.has(chave);
  }

  // Listar todas as chaves
  listarChaves() {
    return Array.from(this.dados.keys());
  }

  // Limpar todos os dados
  limpar() {
    this.dados.clear();
    this.variaveis.clear();
  }

  // Gerenciar variáveis
  definirVariavel(nome, valor) {
    this.variaveis.set(nome, valor);
  }

  obterVariavel(nome) {
    return this.variaveis.get(nome);
  }

  // Dados do usuário
  salvarDadosUsuario(userId, chave, valor) {
    const userKey = `user:${userId}:${chave}`;
    this.salvar(userKey, valor);
  }

  carregarDadosUsuario(userId, chave) {
    const userKey = `user:${userId}:${chave}`;
    return this.carregar(userKey);
  }

  // Dados do servidor
  salvarDadosServidor(guildId, chave, valor) {
    const guildKey = `guild:${guildId}:${chave}`;
    this.salvar(guildKey, valor);
  }

  carregarDadosServidor(guildId, chave) {
    const guildKey = `guild:${guildId}:${chave}`;
    return this.carregar(guildKey);
  }

  // Contador
  incrementar(chave, quantidade = 1) {
    const valorAtual = this.carregar(chave) || 0;
    const novoValor = Number(valorAtual) + quantidade;
    this.salvar(chave, novoValor);
    return novoValor;
  }

  // Adicionar a lista
  adicionarLista(chave, item) {
    const lista = this.carregar(chave) || [];
    if (!Array.isArray(lista)) {
      throw new Error(`${chave} não é uma lista`);
    }
    lista.push(item);
    this.salvar(chave, lista);
    return lista;
  }

  // Obter estatísticas
  obterEstatisticas() {
    return {
      totalChaves: this.dados.size,
      totalVariaveis: this.variaveis.size,
      chaves: this.listarChaves()
    };
  }
}

module.exports = { MemoryStore };