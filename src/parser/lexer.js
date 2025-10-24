// lexer

class Token {
  constructor(tipo, valor, linha, coluna) {
    this.tipo = tipo;
    this.valor = valor;
    this.linha = linha;
    this.coluna = coluna;
  }
}

// Tipos de tokens
const TipoToken = {
  // Palavras-chave
  QUANDO_MENSAGEM: 'QUANDO_MENSAGEM',
  QUANDO_INICIAR: 'QUANDO_INICIAR',
  QUANDO_MEMBRO_ENTRAR: 'QUANDO_MEMBRO_ENTRAR',
  QUANDO_MEMBRO_SAIR: 'QUANDO_MEMBRO_SAIR',
  QUANDO_COMANDO: 'QUANDO_COMANDO',
  QUANDO_BOTAO: 'QUANDO_BOTAO',
  QUANDO_MENU: 'QUANDO_MENU',
  QUANDO_REAGIR: 'QUANDO_REAGIR',
  
  // Ações
  ENVIAR: 'ENVIAR',
  ENVIAR_GERAL: 'ENVIAR_GERAL',
  ENVIAR_PRIVADO: 'ENVIAR_PRIVADO',
  RESPONDER: 'RESPONDER',
  EDITAR: 'EDITAR',
  DELETAR: 'DELETAR',
  REAGIR: 'REAGIR',
  ESPERAR: 'ESPERAR',
  
  // Gerenciamento de servidor
  CRIAR_CANAL: 'CRIAR_CANAL',
  DELETAR_CANAL: 'DELETAR_CANAL',
  CRIAR_CARGO: 'CRIAR_CARGO',
  DAR_CARGO: 'DAR_CARGO',
  REMOVER_CARGO: 'REMOVER_CARGO',
  CRIAR_CATEGORIA: 'CRIAR_CATEGORIA',
  BANIR: 'BANIR',
  EXPULSAR: 'EXPULSAR',
  TIMEOUT: 'TIMEOUT',
  
  // Embeds e componentes
  CRIAR_EMBED: 'CRIAR_EMBED',
  CRIAR_BOTAO: 'CRIAR_BOTAO',
  CRIAR_MENU: 'CRIAR_MENU',
  
  // Dados e variáveis
  SALVAR: 'SALVAR',
  CARREGAR: 'CARREGAR',
  DELETAR_DADO: 'DELETAR_DADO',
  DEFINIR: 'DEFINIR',
  
  // Controle de fluxo
  SE: 'SE',
  SENAO: 'SENAO',
  PARA: 'PARA',
  ENQUANTO: 'ENQUANTO',
  
  // Operadores e símbolos
  STRING: 'STRING',
  NUMERO: 'NUMERO',
  IDENTIFICADOR: 'IDENTIFICADOR',
  ABRE_CHAVE: 'ABRE_CHAVE',
  FECHA_CHAVE: 'FECHA_CHAVE',
  ABRE_PAREN: 'ABRE_PAREN',
  FECHA_PAREN: 'FECHA_PAREN',
  VIRGULA: 'VIRGULA',
  DOIS_PONTOS: 'DOIS_PONTOS',
  IGUAL: 'IGUAL',
  MAIOR: 'MAIOR',
  MENOR: 'MENOR',
  MAIS: 'MAIS',
  MENOS: 'MENOS',
  E: 'E',
  OU: 'OU',
  
  // Especiais
  NOVA_LINHA: 'NOVA_LINHA',
  EOF: 'EOF',
  COMENTARIO: 'COMENTARIO'
};

// Palavras-chave da linguagem
const PALAVRAS_CHAVE = {
  'quando_mensagem': TipoToken.QUANDO_MENSAGEM,
  'quando_iniciar': TipoToken.QUANDO_INICIAR,
  'quando_membro_entrar': TipoToken.QUANDO_MEMBRO_ENTRAR,
  'quando_membro_sair': TipoToken.QUANDO_MEMBRO_SAIR,
  'quando_comando': TipoToken.QUANDO_COMANDO,
  'quando_botao': TipoToken.QUANDO_BOTAO,
  'quando_menu': TipoToken.QUANDO_MENU,
  'quando_reagir': TipoToken.QUANDO_REAGIR,
  
  'enviar': TipoToken.ENVIAR,
  'enviar_geral': TipoToken.ENVIAR_GERAL,
  'enviar_privado': TipoToken.ENVIAR_PRIVADO,
  'responder': TipoToken.RESPONDER,
  'editar': TipoToken.EDITAR,
  'deletar': TipoToken.DELETAR,
  'reagir': TipoToken.REAGIR,
  'esperar': TipoToken.ESPERAR,
  
  'criar_canal': TipoToken.CRIAR_CANAL,
  'deletar_canal': TipoToken.DELETAR_CANAL,
  'criar_cargo': TipoToken.CRIAR_CARGO,
  'dar_cargo': TipoToken.DAR_CARGO,
  'remover_cargo': TipoToken.REMOVER_CARGO,
  'criar_categoria': TipoToken.CRIAR_CATEGORIA,
  'banir': TipoToken.BANIR,
  'expulsar': TipoToken.EXPULSAR,
  'timeout': TipoToken.TIMEOUT,
  
  'criar_embed': TipoToken.CRIAR_EMBED,
  'criar_botao': TipoToken.CRIAR_BOTAO,
  'criar_menu': TipoToken.CRIAR_MENU,
  
  'salvar': TipoToken.SALVAR,
  'carregar': TipoToken.CARREGAR,
  'deletar_dado': TipoToken.DELETAR_DADO,
  'definir': TipoToken.DEFINIR,
  
  'se': TipoToken.SE,
  'senao': TipoToken.SENAO,
  'para': TipoToken.PARA,
  'enquanto': TipoToken.ENQUANTO,
  
  'e': TipoToken.E,
  'ou': TipoToken.OU
};

class Lexer {
  constructor(codigo) {
    this.codigo = codigo;
    this.posicao = 0;
    this.linha = 1;
    this.coluna = 1;
    this.tokens = [];
  }

  caractereAtual() {
    if (this.posicao >= this.codigo.length) return null;
    return this.codigo[this.posicao];
  }

  proximoCaractere() {
    if (this.posicao + 1 >= this.codigo.length) return null;
    return this.codigo[this.posicao + 1];
  }

  avancar() {
    if (this.caractereAtual() === '\n') {
      this.linha++;
      this.coluna = 1;
    } else {
      this.coluna++;
    }
    this.posicao++;
  }

  pularEspacos() {
    while (this.caractereAtual() && /\s/.test(this.caractereAtual()) && this.caractereAtual() !== '\n') {
      this.avancar();
    }
  }

  lerString() {
    const linhaInicial = this.linha;
    const colunaInicial = this.coluna;
    const aspas = this.caractereAtual();
    this.avancar(); // Pula aspas iniciais

    let valor = '';
    while (this.caractereAtual() && this.caractereAtual() !== aspas) {
      if (this.caractereAtual() === '\\') {
        this.avancar();
        const prox = this.caractereAtual();
        if (prox === 'n') valor += '\n';
        else if (prox === 't') valor += '\t';
        else if (prox === '\\') valor += '\\';
        else if (prox === aspas) valor += aspas;
        else valor += prox;
        this.avancar();
      } else {
        valor += this.caractereAtual();
        this.avancar();
      }
    }

    if (!this.caractereAtual()) {
      throw new Error(`Erro na linha ${linhaInicial}: String não fechada`);
    }

    this.avancar(); // Pula aspas finais
    return new Token(TipoToken.STRING, valor, linhaInicial, colunaInicial);
  }

  lerNumero() {
    const linhaInicial = this.linha;
    const colunaInicial = this.coluna;
    let valor = '';

    while (this.caractereAtual() && /[0-9.]/.test(this.caractereAtual())) {
      valor += this.caractereAtual();
      this.avancar();
    }

    // Verifica sufixos de tempo (s, m, h)
    if (this.caractereAtual() && /[smh]/.test(this.caractereAtual())) {
      valor += this.caractereAtual();
      this.avancar();
    }

    return new Token(TipoToken.NUMERO, valor, linhaInicial, colunaInicial);
  }

  lerIdentificador() {
    const linhaInicial = this.linha;
    const colunaInicial = this.coluna;
    let valor = '';

    while (this.caractereAtual() && /[a-zA-Z0-9_]/.test(this.caractereAtual())) {
      valor += this.caractereAtual();
      this.avancar();
    }

    const tipo = PALAVRAS_CHAVE[valor] || TipoToken.IDENTIFICADOR;
    return new Token(tipo, valor, linhaInicial, colunaInicial);
  }

  lerComentario() {
    while (this.caractereAtual() && this.caractereAtual() !== '\n') {
      this.avancar();
    }
  }

  tokenizar() {
    while (this.posicao < this.codigo.length) {
      this.pularEspacos();

      if (!this.caractereAtual()) break;

      const char = this.caractereAtual();
      const linhaAtual = this.linha;
      const colunaAtual = this.coluna;

      // Comentários
      if (char === '/' && this.proximoCaractere() === '/') {
        this.lerComentario();
        continue;
      }

      // Strings
      if (char === '"' || char === "'") {
        this.tokens.push(this.lerString());
        continue;
      }

      // Números
      if (/[0-9]/.test(char)) {
        this.tokens.push(this.lerNumero());
        continue;
      }

      // Identificadores e palavras-chave
      if (/[a-zA-Z_]/.test(char)) {
        this.tokens.push(this.lerIdentificador());
        continue;
      }

      // Símbolos
      if (char === '{') {
        this.tokens.push(new Token(TipoToken.ABRE_CHAVE, '{', linhaAtual, colunaAtual));
        this.avancar();
        continue;
      }

      if (char === '}') {
        this.tokens.push(new Token(TipoToken.FECHA_CHAVE, '}', linhaAtual, colunaAtual));
        this.avancar();
        continue;
      }

      if (char === '(') {
        this.tokens.push(new Token(TipoToken.ABRE_PAREN, '(', linhaAtual, colunaAtual));
        this.avancar();
        continue;
      }

      if (char === ')') {
        this.tokens.push(new Token(TipoToken.FECHA_PAREN, ')', linhaAtual, colunaAtual));
        this.avancar();
        continue;
      }

      if (char === ',') {
        this.tokens.push(new Token(TipoToken.VIRGULA, ',', linhaAtual, colunaAtual));
        this.avancar();
        continue;
      }

      if (char === ':') {
        this.tokens.push(new Token(TipoToken.DOIS_PONTOS, ':', linhaAtual, colunaAtual));
        this.avancar();
        continue;
      }

      if (char === '=') {
        this.tokens.push(new Token(TipoToken.IGUAL, '=', linhaAtual, colunaAtual));
        this.avancar();
        continue;
      }

      if (char === '>') {
        this.tokens.push(new Token(TipoToken.MAIOR, '>', linhaAtual, colunaAtual));
        this.avancar();
        continue;
      }

      if (char === '<') {
        this.tokens.push(new Token(TipoToken.MENOR, '<', linhaAtual, colunaAtual));
        this.avancar();
        continue;
      }

      if (char === '+') {
        this.tokens.push(new Token(TipoToken.MAIS, '+', linhaAtual, colunaAtual));
        this.avancar();
        continue;
      }

      if (char === '-') {
        this.tokens.push(new Token(TipoToken.MENOS, '-', linhaAtual, colunaAtual));
        this.avancar();
        continue;
      }

      if (char === '\n') {
        this.tokens.push(new Token(TipoToken.NOVA_LINHA, '\\n', linhaAtual, colunaAtual));
        this.avancar();
        continue;
      }

      throw new Error(`Erro na linha ${linhaAtual}: Caractere inesperado '${char}'`);
    }

    this.tokens.push(new Token(TipoToken.EOF, null, this.linha, this.coluna));
    return this.tokens;
  }
}

module.exports = { Lexer, Token, TipoToken };