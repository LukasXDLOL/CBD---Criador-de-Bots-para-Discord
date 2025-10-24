// jsonStore

const fs = require('fs');
const path = require('path');

class JsonStore {
  constructor(caminhoArquivo = './data/store.json') {
    this.caminhoArquivo = caminhoArquivo;
    this.dados = {};
    this.carregarArquivo();
  }

  // Garante que o diretório existe
  garantirDiretorio() {
    const dir = path.dirname(this.caminhoArquivo);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  // Carregar dados do arquivo
  carregarArquivo() {
    try {
      this.garantirDiretorio();
      
      if (fs.existsSync(this.caminhoArquivo)) {
        const conteudo = fs.readFileSync(this.caminhoArquivo, 'utf8');
        this.dados = JSON.parse(conteudo);
      } else {
        this.dados = {};
        this.salvarArquivo();
      }
    } catch (erro) {
      console.error('Erro ao carregar arquivo JSON:', erro.message);
      this.dados = {};
    }
  }

  // Salvar dados no arquivo
  salvarArquivo() {
    try {
      this.garantirDiretorio();
      const conteudo = JSON.stringify(this.dados, null, 2);
      fs.writeFileSync(this.caminhoArquivo, conteudo, 'utf8');
      return true;
    } catch (erro) {
      console.error('Erro ao salvar arquivo JSON:', erro.message);
      return false;
    }
  }

  // Salvar dados
  salvar(chave, valor) {
    this.dados[chave] = valor;
    return this.salvarArquivo();
  }

  // Carregar dados
  carregar(chave) {
    return this.dados[chave] || null;
  }

  // Deletar dados
  deletar(chave) {
    if (chave in this.dados) {
      delete this.dados[chave];
      this.salvarArquivo();
      return true;
    }
    return false;
  }

  // Verificar se existe
  existe(chave) {
    return chave in this.dados;
  }

  // Listar todas as chaves
  listarChaves() {
    return Object.keys(this.dados);
  }

  // Limpar todos os dados
  limpar() {
    this.dados = {};
    return this.salvarArquivo();
  }

  // Dados do usuário
  salvarDadosUsuario(userId, chave, valor) {
    const userKey = `user:${userId}:${chave}`;
    return this.salvar(userKey, valor);
  }

  carregarDadosUsuario(userId, chave) {
    const userKey = `user:${userId}:${chave}`;
    return this.carregar(userKey);
  }

  // Dados do servidor
  salvarDadosServidor(guildId, chave, valor) {
    const guildKey = `guild:${guildId}:${chave}`;
    return this.salvar(guildKey, valor);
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

  // Remover de lista
  removerLista(chave, item) {
    const lista = this.carregar(chave) || [];
    if (!Array.isArray(lista)) {
      throw new Error(`${chave} não é uma lista`);
    }
    const novaLista = lista.filter(i => i !== item);
    this.salvar(chave, novaLista);
    return novaLista;
  }

  // Obter estatísticas
  obterEstatisticas() {
    return {
      totalChaves: Object.keys(this.dados).length,
      chaves: this.listarChaves(),
      tamanhoArquivo: this.obterTamanhoArquivo()
    };
  }

  // Obter tamanho do arquivo
  obterTamanhoArquivo() {
    try {
      if (fs.existsSync(this.caminhoArquivo)) {
        const stats = fs.statSync(this.caminhoArquivo);
        return `${(stats.size / 1024).toFixed(2)} KB`;
      }
    } catch (erro) {
      return 'Desconhecido';
    }
    return '0 KB';
  }

  // Backup dos dados
  criarBackup() {
    try {
      const timestamp = new Date().toISOString().replace(/:/g, '-');
      const caminhoBackup = this.caminhoArquivo.replace('.json', `_backup_${timestamp}.json`);
      fs.copyFileSync(this.caminhoArquivo, caminhoBackup);
      return caminhoBackup;
    } catch (erro) {
      console.error('Erro ao criar backup:', erro.message);
      return null;
    }
  }
}

module.exports = { JsonStore };