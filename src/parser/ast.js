// ast

class No {
  constructor(tipo) {
    this.tipo = tipo;
  }
}

// Nó do programa principal
class NoPrograma extends No {
  constructor(declaracoes) {
    super('Programa');
    this.declaracoes = declaracoes;
  }
}

// Nó de evento (quando_mensagem, quando_iniciar, etc)
class NoEvento extends No {
  constructor(tipoEvento, parametros, bloco) {
    super('Evento');
    this.tipoEvento = tipoEvento;
    this.parametros = parametros;
    this.bloco = bloco;
  }
}

// Nó de ação (enviar, esperar, criar_canal, etc)
class NoAcao extends No {
  constructor(nomeAcao, argumentos) {
    super('Acao');
    this.nomeAcao = nomeAcao;
    this.argumentos = argumentos;
  }
}

// Nó de bloco de código
class NoBloco extends No {
  constructor(declaracoes) {
    super('Bloco');
    this.declaracoes = declaracoes;
  }
}

// Nó literal (string, número)
class NoLiteral extends No {
  constructor(valor, tipoLiteral) {
    super('Literal');
    this.valor = valor;
    this.tipoLiteral = tipoLiteral;
  }
}

// Nó de identificador (variável)
class NoIdentificador extends No {
  constructor(nome) {
    super('Identificador');
    this.nome = nome;
  }
}

// Nó de atribuição (definir x = 10)
class NoAtribuicao extends No {
  constructor(identificador, valor) {
    super('Atribuicao');
    this.identificador = identificador;
    this.valor = valor;
  }
}

// Nó de condicional (se ... senao ...)
class NoCondicional extends No {
  constructor(condicao, blocoSe, blocoSenao = null) {
    super('Condicional');
    this.condicao = condicao;
    this.blocoSe = blocoSe;
    this.blocoSenao = blocoSenao;
  }
}

// Nó de expressão binária (x > 5, x + 10)
class NoExpressaoBinaria extends No {
  constructor(esquerda, operador, direita) {
    super('ExpressaoBinaria');
    this.esquerda = esquerda;
    this.operador = operador;
    this.direita = direita;
  }
}

// Nó de loop (para, enquanto)
class NoLoop extends No {
  constructor(tipoLoop, condicao, bloco) {
    super('Loop');
    this.tipoLoop = tipoLoop;
    this.condicao = condicao;
    this.bloco = bloco;
  }
}

// Nó de embed
class NoEmbed extends No {
  constructor(propriedades) {
    super('Embed');
    this.propriedades = propriedades; // { titulo, descricao, cor, campos, etc }
  }
}

// Nó de componente (botão, menu)
class NoComponente extends No {
  constructor(tipoComponente, propriedades) {
    super('Componente');
    this.tipoComponente = tipoComponente;
    this.propriedades = propriedades;
  }
}

module.exports = {
  No,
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
};