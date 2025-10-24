// errors

class CBDError extends Error {
  constructor(mensagem, linha = null, coluna = null) {
    super(mensagem);
    this.name = 'CBDError';
    this.linha = linha;
    this.coluna = coluna;
  }

  toString() {
    let msg = `[${this.name}] ${this.message}`;
    if (this.linha !== null) {
      msg += ` (Linha ${this.linha}`;
      if (this.coluna !== null) {
        msg += `, Coluna ${this.coluna}`;
      }
      msg += ')';
    }
    return msg;
  }
}

class ErroSintaxe extends CBDError {
  constructor(mensagem, linha, coluna) {
    super(mensagem, linha, coluna);
    this.name = 'ErroSintaxe';
  }
}

class ErroExecucao extends CBDError {
  constructor(mensagem, linha) {
    super(mensagem, linha);
    this.name = 'ErroExecucao';
  }
}

class ErroVariavel extends CBDError {
  constructor(variavel, linha) {
    super(`Variável '${variavel}' não definida`, linha);
    this.name = 'ErroVariavel';
  }
}

class ErroDiscord extends CBDError {
  constructor(mensagem, detalhes = null) {
    super(mensagem);
    this.name = 'ErroDiscord';
    this.detalhes = detalhes;
  }

  toString() {
    let msg = super.toString();
    if (this.detalhes) {
      msg += `\nDetalhes: ${this.detalhes}`;
    }
    return msg;
  }
}

function formatarErro(erro, verbose = false) {
  if (erro instanceof CBDError) {
    return erro.toString();
  }

  if (verbose) {
    return `Erro inesperado: ${erro.message}\n${erro.stack}`;
  }

  return `Erro inesperado: ${erro.message}`;
}

module.exports = {
  CBDError,
  ErroSintaxe,
  ErroExecucao,
  ErroVariavel,
  ErroDiscord,
  formatarErro
};