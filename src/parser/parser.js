// parser

const { TipoToken } = require('./lexer');
const {
  NoPrograma,
  NoEvento,
  NoAcao,
  NoBloco,
  NoLiteral,
  NoIdentificador,
  NoAtribuicao,
  NoCondicional,
  NoExpressaoBinaria,
  NoLoop,
  NoEmbed,
  NoComponente
} = require('./ast');

class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.posicao = 0;
  }

  tokenAtual() {
    return this.tokens[this.posicao];
  }

  avancar() {
    this.posicao++;
  }

  esperar(tipo) {
    const token = this.tokenAtual();
    if (token.tipo !== tipo) {
      throw new Error(
        `Erro de sintaxe na linha ${token.linha}: ` +
        `Esperado ${tipo}, mas encontrado ${token.tipo}`
      );
    }
    this.avancar();
    return token;
  }

  pularNovasLinhas() {
    while (this.tokenAtual().tipo === TipoToken.NOVA_LINHA) {
      this.avancar();
    }
  }

  parse() {
    const declaracoes = [];

    while (this.tokenAtual().tipo !== TipoToken.EOF) {
      this.pularNovasLinhas();
      
      if (this.tokenAtual().tipo === TipoToken.EOF) break;

      const declaracao = this.parseDeclaracao();
      if (declaracao) {
        declaracoes.push(declaracao);
      }

      this.pularNovasLinhas();
    }

    return new NoPrograma(declaracoes);
  }

  parseDeclaracao() {
    const token = this.tokenAtual();

    // Eventos
    if (this.isEvento(token.tipo)) {
      return this.parseEvento();
    }

    // Atribuição
    if (token.tipo === TipoToken.DEFINIR) {
      return this.parseAtribuicao();
    }

    // Condicional
    if (token.tipo === TipoToken.SE) {
      return this.parseCondicional();
    }

    // Loop
    if (token.tipo === TipoToken.ENQUANTO || token.tipo === TipoToken.PARA) {
      return this.parseLoop();
    }

    // Ação standalone (fora de eventos)
    if (this.isAcao(token.tipo)) {
      return this.parseAcao();
    }

    throw new Error(
      `Erro de sintaxe na linha ${token.linha}: ` +
      `Declaração inesperada '${token.valor}'`
    );
  }

  isEvento(tipo) {
    return [
      TipoToken.QUANDO_MENSAGEM,
      TipoToken.QUANDO_INICIAR,
      TipoToken.QUANDO_MEMBRO_ENTRAR,
      TipoToken.QUANDO_MEMBRO_SAIR,
      TipoToken.QUANDO_COMANDO,
      TipoToken.QUANDO_BOTAO,
      TipoToken.QUANDO_MENU,
      TipoToken.QUANDO_REAGIR
    ].includes(tipo);
  }

  isAcao(tipo) {
    return [
      TipoToken.ENVIAR,
      TipoToken.ENVIAR_GERAL,
      TipoToken.ENVIAR_PRIVADO,
      TipoToken.RESPONDER,
      TipoToken.EDITAR,
      TipoToken.DELETAR,
      TipoToken.REAGIR,
      TipoToken.ESPERAR,
      TipoToken.CRIAR_CANAL,
      TipoToken.DELETAR_CANAL,
      TipoToken.CRIAR_CARGO,
      TipoToken.DAR_CARGO,
      TipoToken.REMOVER_CARGO,
      TipoToken.CRIAR_CATEGORIA,
      TipoToken.BANIR,
      TipoToken.EXPULSAR,
      TipoToken.TIMEOUT,
      TipoToken.CRIAR_EMBED,
      TipoToken.CRIAR_BOTAO,
      TipoToken.CRIAR_MENU,
      TipoToken.SALVAR,
      TipoToken.CARREGAR,
      TipoToken.DELETAR_DADO
    ].includes(tipo);
  }

  parseEvento() {
    const tipoEvento = this.tokenAtual().tipo;
    this.avancar();

    let parametros = [];

    // Se não for quando_iniciar, espera parâmetros
    if (tipoEvento !== TipoToken.QUANDO_INICIAR && 
        tipoEvento !== TipoToken.QUANDO_MEMBRO_ENTRAR &&
        tipoEvento !== TipoToken.QUANDO_MEMBRO_SAIR) {
      
      // Para eventos com string (quando_mensagem "oi")
      if (this.tokenAtual().tipo === TipoToken.STRING) {
        parametros.push(new NoLiteral(this.tokenAtual().valor, 'string'));
        this.avancar();
      }
    }

    this.pularNovasLinhas();
    const bloco = this.parseBloco();

    return new NoEvento(tipoEvento, parametros, bloco);
  }

  parseBloco() {
    this.esperar(TipoToken.ABRE_CHAVE);
    this.pularNovasLinhas();

    const declaracoes = [];

    while (this.tokenAtual().tipo !== TipoToken.FECHA_CHAVE) {
      if (this.tokenAtual().tipo === TipoToken.EOF) {
        throw new Error('Erro: Bloco não fechado, esperado "}"');
      }

      const declaracao = this.parseDeclaracaoBloco();
      if (declaracao) {
        declaracoes.push(declaracao);
      }

      this.pularNovasLinhas();
    }

    this.esperar(TipoToken.FECHA_CHAVE);

    return new NoBloco(declaracoes);
  }

  parseDeclaracaoBloco() {
    const token = this.tokenAtual();

    if (token.tipo === TipoToken.DEFINIR) {
      return this.parseAtribuicao();
    }

    if (token.tipo === TipoToken.SE) {
      return this.parseCondicional();
    }

    if (token.tipo === TipoToken.ENQUANTO || token.tipo === TipoToken.PARA) {
      return this.parseLoop();
    }

    if (this.isAcao(token.tipo)) {
      return this.parseAcao();
    }

    throw new Error(
      `Erro de sintaxe na linha ${token.linha}: ` +
      `Comando inesperado '${token.valor}'`
    );
  }

  parseAcao() {
    const nomeAcao = this.tokenAtual().tipo;
    this.avancar();

    const argumentos = [];

    // Parse argumentos (strings, números, identificadores)
    while (
      this.tokenAtual().tipo !== TipoToken.NOVA_LINHA &&
      this.tokenAtual().tipo !== TipoToken.EOF &&
      this.tokenAtual().tipo !== TipoToken.FECHA_CHAVE
    ) {
      if (this.tokenAtual().tipo === TipoToken.STRING) {
        argumentos.push(new NoLiteral(this.tokenAtual().valor, 'string'));
        this.avancar();
      } else if (this.tokenAtual().tipo === TipoToken.NUMERO) {
        argumentos.push(new NoLiteral(this.tokenAtual().valor, 'numero'));
        this.avancar();
      } else if (this.tokenAtual().tipo === TipoToken.IDENTIFICADOR) {
        argumentos.push(new NoIdentificador(this.tokenAtual().valor));
        this.avancar();
      } else if (this.tokenAtual().tipo === TipoToken.VIRGULA) {
        this.avancar();
      } else {
        break;
      }
    }

    return new NoAcao(nomeAcao, argumentos);
  }

  parseAtribuicao() {
    this.esperar(TipoToken.DEFINIR);

    const identificador = this.tokenAtual().valor;
    this.esperar(TipoToken.IDENTIFICADOR);

    this.esperar(TipoToken.IGUAL);

    let valor;
    if (this.tokenAtual().tipo === TipoToken.STRING) {
      valor = new NoLiteral(this.tokenAtual().valor, 'string');
      this.avancar();
    } else if (this.tokenAtual().tipo === TipoToken.NUMERO) {
      valor = new NoLiteral(this.tokenAtual().valor, 'numero');
      this.avancar();
    } else if (this.tokenAtual().tipo === TipoToken.IDENTIFICADOR) {
      valor = new NoIdentificador(this.tokenAtual().valor);
      this.avancar();
    } else {
      throw new Error(
        `Erro na linha ${this.tokenAtual().linha}: ` +
        `Valor inválido para atribuição`
      );
    }

    return new NoAtribuicao(identificador, valor);
  }

  parseCondicional() {
    this.esperar(TipoToken.SE);

    const condicao = this.parseExpressao();

    this.pularNovasLinhas();
    const blocoSe = this.parseBloco();

    let blocoSenao = null;
    this.pularNovasLinhas();

    if (this.tokenAtual().tipo === TipoToken.SENAO) {
      this.avancar();
      this.pularNovasLinhas();
      blocoSenao = this.parseBloco();
    }

    return new NoCondicional(condicao, blocoSe, blocoSenao);
  }

  parseLoop() {
    const tipoLoop = this.tokenAtual().tipo;
    this.avancar();

    const condicao = this.parseExpressao();

    this.pularNovasLinhas();
    const bloco = this.parseBloco();

    return new NoLoop(tipoLoop, condicao, bloco);
  }

  parseExpressao() {
    let esquerda = this.parseTermoPrimario();

    while (
      this.tokenAtual().tipo === TipoToken.MAIOR ||
      this.tokenAtual().tipo === TipoToken.MENOR ||
      this.tokenAtual().tipo === TipoToken.IGUAL ||
      this.tokenAtual().tipo === TipoToken.E ||
      this.tokenAtual().tipo === TipoToken.OU
    ) {
      const operador = this.tokenAtual().tipo;
      this.avancar();
      const direita = this.parseTermoPrimario();
      esquerda = new NoExpressaoBinaria(esquerda, operador, direita);
    }

    return esquerda;
  }

  parseTermoPrimario() {
    const token = this.tokenAtual();

    if (token.tipo === TipoToken.STRING) {
      this.avancar();
      return new NoLiteral(token.valor, 'string');
    }

    if (token.tipo === TipoToken.NUMERO) {
      this.avancar();
      return new NoLiteral(token.valor, 'numero');
    }

    if (token.tipo === TipoToken.IDENTIFICADOR) {
      this.avancar();
      return new NoIdentificador(token.valor);
    }

    if (token.tipo === TipoToken.ABRE_PAREN) {
      this.avancar();
      const expr = this.parseExpressao();
      this.esperar(TipoToken.FECHA_PAREN);
      return expr;
    }

    throw new Error(
      `Erro na linha ${token.linha}: ` +
      `Expressão inválida '${token.valor}'`
    );
  }
}

module.exports = { Parser };