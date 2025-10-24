/**
 * RUNTIME - Motor de Execução
 * Executa a AST e interage com o Discord
 */

const { Client, GatewayIntentBits, Partials } = require('discord.js');
const { TipoToken } = require( '../../parser/lexer.js');
const { MemoryStore } = require('../../storage/memoryStore');
const { JsonStore } = require('../../storage/jsonStore');

// Importar ações
const { 
  enviar, 
  enviarGeral, 
  enviarPrivado, 
  responder, 
  editar, 
  deletar, 
  reagir 
} = require('./enviar.js');

const { esperar } = require('./esperar.js');

const { 
  criarCanal, 
  deletarCanal, 
  criarCategoria,
  criarCanalVoz,
  criarForum,
  renomearCanal,
  definirTopico,
  definirSlowmode
} = require('./criar_canal.js');

const { 
  criarCargo, 
  darCargo, 
  removerCargo, 
  banir, 
  expulsar, 
  timeout,
  removerTimeout,
  mudarNickname,
  criarEmoji,
  criarWebhook
} = require('./servidor.js');

const { 
  criarEmbed, 
  adicionarCampo, 
  criarBotao, 
  criarMenu, 
  criarModal,
  mostrarModal,
  limparComponentes
} = require('./componentes.js');

class Runtime {
  constructor(ast, opcoes = {}) {
    this.ast = ast;
    this.opcoes = opcoes;
    this.client = null;
    this.contexto = {};
    this.eventos = {};
    this.variaveis = new Map();
    this.embedAtual = null;
    this.componentesAtuais = [];
    this.modalAtual = null;

    // Storage
    if (opcoes.usarJsonStore) {
      this.store = new JsonStore(opcoes.caminhoStore);
    } else {
      this.store = new MemoryStore();
    }

    // Verbose mode
    this.verbose = opcoes.verbose || false;

    // Registrar ações disponíveis
    this.acoes = this.registrarAcoes();
  }

  log(mensagem) {
    if (this.verbose) {
      console.log(`[CBD Runtime] ${mensagem}`);
    }
  }

  registrarAcoes() {
    return {
      [TipoToken.ENVIAR]: enviar,
      [TipoToken.ENVIAR_GERAL]: enviarGeral,
      [TipoToken.ENVIAR_PRIVADO]: enviarPrivado,
      [TipoToken.RESPONDER]: responder,
      [TipoToken.EDITAR]: editar,
      [TipoToken.DELETAR]: deletar,
      [TipoToken.REAGIR]: reagir,
      [TipoToken.ESPERAR]: esperar,
      [TipoToken.CRIAR_CANAL]: criarCanal,
      [TipoToken.DELETAR_CANAL]: deletarCanal,
      [TipoToken.CRIAR_CATEGORIA]: criarCategoria,
      [TipoToken.CRIAR_CARGO]: criarCargo,
      [TipoToken.DAR_CARGO]: darCargo,
      [TipoToken.REMOVER_CARGO]: removerCargo,
      [TipoToken.BANIR]: banir,
      [TipoToken.EXPULSAR]: expulsar,
      [TipoToken.TIMEOUT]: timeout,
      [TipoToken.CRIAR_EMBED]: criarEmbed,
      [TipoToken.CRIAR_BOTAO]: criarBotao,
      [TipoToken.CRIAR_MENU]: criarMenu,
      [TipoToken.CRIAR_MODAL]: criarModal
    };
  }

  async executar(token) {
    this.log('Iniciando execução...');

    // Criar client do Discord
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildPresences
      ],
      partials: [
        Partials.Channel,
        Partials.Message,
        Partials.User,
        Partials.GuildMember,
        Partials.Reaction
      ]
    });

    // Processar AST e registrar eventos
    await this.processarAST(this.ast);

    // Login no Discord
    this.log('Conectando ao Discord...');
    await this.client.login(token);

    return this.client;
  }

  async processarAST(ast) {
    for (const declaracao of ast.declaracoes) {
      await this.executarDeclaracao(declaracao, null);
    }
  }

  async executarDeclaracao(no, contexto) {
    switch (no.tipo) {
      case 'Evento':
        this.registrarEvento(no);
        break;

      case 'Acao':
        await this.executarAcao(no, contexto);
        break;

      case 'Atribuicao':
        await this.executarAtribuicao(no, contexto);
        break;

      case 'Condicional':
        await this.executarCondicional(no, contexto);
        break;

      case 'Loop':
        await this.executarLoop(no, contexto);
        break;

      default:
        this.log(`Tipo de nó desconhecido: ${no.tipo}`);
    }
  }

  registrarEvento(noEvento) {
    const tipoEvento = noEvento.tipoEvento;
    const bloco = noEvento.bloco;
    const parametros = noEvento.parametros;

    this.log(`Registrando evento: ${tipoEvento}`);

    switch (tipoEvento) {
      case TipoToken.QUANDO_INICIAR:
        this.client.once('ready', async () => {
          this.log('Bot iniciado!');
          const contexto = { client: this.client };
          await this.executarBloco(bloco, contexto);
        });
        break;

      case TipoToken.QUANDO_MENSAGEM:
        const textoEsperado = parametros[0] ? parametros[0].valor : null;
        
        this.client.on('messageCreate', async (message) => {
          if (message.author.bot) return;

          if (!textoEsperado || message.content.toLowerCase().includes(textoEsperado.toLowerCase())) {
            const contexto = {
              client: this.client,
              mensagem: message,
              canal: message.channel,
              usuario: message.author,
              servidor: message.guild
            };
            await this.executarBloco(bloco, contexto);
          }
        });
        break;

      case TipoToken.QUANDO_MEMBRO_ENTRAR:
        this.client.on('guildMemberAdd', async (member) => {
          const contexto = {
            client: this.client,
            usuario: member.user,
            membro: member,
            servidor: member.guild
          };
          await this.executarBloco(bloco, contexto);
        });
        break;

      case TipoToken.QUANDO_MEMBRO_SAIR:
        this.client.on('guildMemberRemove', async (member) => {
          const contexto = {
            client: this.client,
            usuario: member.user,
            membro: member,
            servidor: member.guild
          };
          await this.executarBloco(bloco, contexto);
        });
        break;

      case TipoToken.QUANDO_COMANDO:
        const comando = parametros[0] ? parametros[0].valor : null;
        
        this.client.on('interactionCreate', async (interaction) => {
          if (!interaction.isChatInputCommand()) return;
          
          if (!comando || interaction.commandName === comando) {
            const contexto = {
              client: this.client,
              interacao: interaction,
              canal: interaction.channel,
              usuario: interaction.user,
              servidor: interaction.guild
            };
            await this.executarBloco(bloco, contexto);
          }
        });
        break;

      case TipoToken.QUANDO_BOTAO:
        const botaoId = parametros[0] ? parametros[0].valor : null;
        
        this.client.on('interactionCreate', async (interaction) => {
          if (!interaction.isButton()) return;
          
          if (!botaoId || interaction.customId === botaoId || interaction.customId.startsWith(botaoId)) {
            const contexto = {
              client: this.client,
              interacao: interaction,
              canal: interaction.channel,
              usuario: interaction.user,
              servidor: interaction.guild
            };
            await this.executarBloco(bloco, contexto);
          }
        });
        break;

      case TipoToken.QUANDO_MENU:
        const menuId = parametros[0] ? parametros[0].valor : null;
        
        this.client.on('interactionCreate', async (interaction) => {
          if (!interaction.isStringSelectMenu()) return;
          
          if (!menuId || interaction.customId === menuId) {
            const contexto = {
              client: this.client,
              interacao: interaction,
              canal: interaction.channel,
              usuario: interaction.user,
              servidor: interaction.guild,
              valorSelecionado: interaction.values[0]
            };
            await this.executarBloco(bloco, contexto);
          }
        });
        break;

      case TipoToken.QUANDO_REAGIR:
        const emojiEsperado = parametros[0] ? parametros[0].valor : null;
        
        this.client.on('messageReactionAdd', async (reaction, user) => {
          if (user.bot) return;

          if (!emojiEsperado || reaction.emoji.name === emojiEsperado) {
            const contexto = {
              client: this.client,
              reacao: reaction,
              mensagem: reaction.message,
              canal: reaction.message.channel,
              usuario: user,
              servidor: reaction.message.guild
            };
            await this.executarBloco(bloco, contexto);
          }
        });
        break;
    }
  }

  async executarBloco(bloco, contextoExterno) {
    // Mesclar contexto externo com contexto do runtime
    const contextoAnterior = this.contexto;
    this.contexto = { ...this.contexto, ...contextoExterno };

    try {
      for (const declaracao of bloco.declaracoes) {
        await this.executarDeclaracao(declaracao, this.contexto);
      }
    } catch (erro) {
      console.error('Erro ao executar bloco:', erro);
      throw erro;
    } finally {
      // Restaurar contexto anterior
      this.contexto = contextoAnterior;
    }
  }

  async executarAcao(noAcao, contexto) {
    const nomeAcao = noAcao.nomeAcao;
    const args = [];

    // Resolver argumentos
    for (const arg of noAcao.argumentos) {
      if (arg.tipo === 'Literal') {
        args.push(arg.valor);
      } else if (arg.tipo === 'Identificador') {
        // Buscar variável
        const valor = this.variaveis.get(arg.nome);
        if (valor !== undefined) {
          args.push(valor);
        } else {
          args.push(arg.nome);
        }
      }
    }

    // Ações de armazenamento
    if (nomeAcao === TipoToken.SALVAR) {
      const chave = args[0];
      const valor = args[1];
      this.store.salvar(chave, valor);
      this.log(`Dados salvos: ${chave}`);
      return;
    }

    if (nomeAcao === TipoToken.CARREGAR) {
      const chave = args[0];
      const valor = this.store.carregar(chave);
      this.log(`Dados carregados: ${chave} = ${valor}`);
      return valor;
    }

    if (nomeAcao === TipoToken.DELETAR_DADO) {
      const chave = args[0];
      this.store.deletar(chave);
      this.log(`Dados deletados: ${chave}`);
      return;
    }

    // Executar ação registrada
    const funcaoAcao = this.acoes[nomeAcao];

    if (!funcaoAcao) {
      throw new Error(`Ação desconhecida: ${nomeAcao}`);
    }

    this.log(`Executando ação: ${nomeAcao}`);
    await funcaoAcao(this, args);
  }

  async executarAtribuicao(noAtribuicao, contexto) {
    const identificador = noAtribuicao.identificador;
    let valor;

    if (noAtribuicao.valor.tipo === 'Literal') {
      valor = noAtribuicao.valor.valor;
    } else if (noAtribuicao.valor.tipo === 'Identificador') {
      valor = this.variaveis.get(noAtribuicao.valor.nome);
    }

    this.variaveis.set(identificador, valor);
    this.log(`Variável definida: ${identificador} = ${valor}`);
  }

  async executarCondicional(noCondicional, contexto) {
    const condicaoVerdadeira = await this.avaliarExpressao(noCondicional.condicao, contexto);

    if (condicaoVerdadeira) {
      await this.executarBloco(noCondicional.blocoSe, contexto);
    } else if (noCondicional.blocoSenao) {
      await this.executarBloco(noCondicional.blocoSenao, contexto);
    }
  }

  async executarLoop(noLoop, contexto) {
    const maxIteracoes = 1000; // Prevenir loops infinitos
    let iteracoes = 0;

    while (await this.avaliarExpressao(noLoop.condicao, contexto)) {
      if (iteracoes >= maxIteracoes) {
        throw new Error('Loop excedeu o número máximo de iterações (1000)');
      }

      await this.executarBloco(noLoop.bloco, contexto);
      iteracoes++;
    }
  }

  async avaliarExpressao(no, contexto) {
    if (no.tipo === 'Literal') {
      return no.valor;
    }

    if (no.tipo === 'Identificador') {
      return this.variaveis.get(no.nome);
    }

    if (no.tipo === 'ExpressaoBinaria') {
      const esquerda = await this.avaliarExpressao(no.esquerda, contexto);
      const direita = await this.avaliarExpressao(no.direita, contexto);

      switch (no.operador) {
        case TipoToken.MAIOR:
          return esquerda > direita;
        case TipoToken.MENOR:
          return esquerda < direita;
        case TipoToken.IGUAL:
          return esquerda == direita;
        case TipoToken.E:
          return esquerda && direita;
        case TipoToken.OU:
          return esquerda || direita;
        case TipoToken.MAIS:
          return esquerda + direita;
        case TipoToken.MENOS:
          return esquerda - direita;
        default:
          throw new Error(`Operador desconhecido: ${no.operador}`);
      }
    }

    return false;
  }

  obterEstatisticas() {
    return {
      eventos: Object.keys(this.eventos).length,
      variaveis: this.variaveis.size,
      storage: this.store.obterEstatisticas()
    };
  }
}

module.exports = { Runtime };