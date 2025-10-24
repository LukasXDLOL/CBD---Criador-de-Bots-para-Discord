/**
 * CLI - Interface de Linha de Comando
 * Executa scripts .bot
 */

const fs = require('fs');
const path = require('path');
require('dotenv').config();
const { Lexer } = require('./parser/lexer.js');
const { Parser } = require('./parser/parser.js');
const { Runtime } = require('./runtime/actions/runtime.js');
const { formatarErro } = require('./utils/errors');

// Cores para terminal
const cores = {
  reset: '\x1b[0m',
  vermelho: '\x1b[31m',
  verde: '\x1b[32m',
  amarelo: '\x1b[33m',
  azul: '\x1b[34m',
  magenta: '\x1b[35m',
  ciano: '\x1b[36m',
  cinza: '\x1b[90m'
};

function exibirBanner() {
  console.log(`${cores.ciano}
╔═══════════════════════════════════════════════════╗
║                                                   ║
║   ██████╗██████╗ ██████╗                          ║
║  ██╔════╝██╔══██╗██╔══██╗                         ║
║  ██║     ██████╔╝██║  ██║                         ║
║  ██║     ██╔══██╗██║  ██║                         ║
║  ╚██████╗██████╔╝██████╔╝                         ║
║   ╚═════╝╚═════╝ ╚═════╝                          ║
║                                                   ║
║   Criador de Bots para Discord                   ║
║   Linguagem interpretada em português            ║
║   v1.0.0                                          ║
║                                                   ║
╚═══════════════════════════════════════════════════╝
${cores.reset}`);
}

function exibirAjuda() {
  console.log(`
${cores.verde}Uso:${cores.reset}
  node src/cli.js <arquivo.bot> [opções]
  ${cores.cinza}ou simplesmente:${cores.reset}
  cbd <arquivo.bot> [opções]

${cores.verde}Opções:${cores.reset}
  -v, --verbose        Modo verbose (mostra detalhes da execução)
  -h, --help          Exibe esta ajuda
  --version           Exibe a versão
  --token <TOKEN>     Token do bot Discord (ou use DISCORD_TOKEN no .env)
  --json-store        Usa armazenamento persistente em JSON
  --store-path <PATH> Caminho do arquivo de armazenamento (padrão: ./data/store.json)

${cores.verde}Exemplos:${cores.reset}
  ${cores.ciano}# Executar arquivo no diretório atual${cores.reset}
  node src/cli.js meubot.bot

  ${cores.ciano}# Executar exemplo${cores.reset}
  node src/cli.js ping.bot
  node src/cli.js scripts/exemplos/ping.bot

  ${cores.ciano}# Com modo verbose${cores.reset}
  node src/cli.js meubot.bot --verbose

  ${cores.ciano}# Com token específico${cores.reset}
  node src/cli.js meubot.bot --token SEU_TOKEN_AQUI

  ${cores.ciano}# Com armazenamento persistente${cores.reset}
  node src/cli.js meubot.bot --json-store --store-path ./dados/bot.json

  ${cores.ciano}# Apenas o nome (sem .bot)${cores.reset}
  node src/cli.js ping

${cores.verde}Variáveis de Ambiente (.env):${cores.reset}
  DISCORD_TOKEN=seu_token_aqui

${cores.verde}Dica:${cores.reset}
  Execute ${cores.amarelo}node src/cli.js${cores.reset} sem argumentos para ver arquivos .bot disponíveis
`);
}

function parseArgs() {
  const args = process.argv.slice(2);
  const opcoes = {
    arquivo: null,
    verbose: false,
    token: process.env.DISCORD_TOKEN,
    usarJsonStore: false,
    caminhoStore: './data/store.json'
  };

  // Se não houver argumentos, mostrar ajuda
  if (args.length === 0) {
    exibirAjuda();
    process.exit(0);
  }

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === '-h' || arg === '--help') {
      exibirAjuda();
      process.exit(0);
    }

    if (arg === '--version') {
      console.log('CBD v1.0.0');
      process.exit(0);
    }

    if (arg === '-v' || arg === '--verbose') {
      opcoes.verbose = true;
      continue;
    }

    if (arg === '--json-store') {
      opcoes.usarJsonStore = true;
      continue;
    }

    if (arg === '--token') {
      opcoes.token = args[++i];
      continue;
    }

    if (arg === '--store-path') {
      opcoes.caminhoStore = args[++i];
      continue;
    }

    // Aceitar qualquer arquivo .bot ou tentar encontrar o arquivo
    if (!opcoes.arquivo) {
      if (arg.endsWith('.bot')) {
        opcoes.arquivo = arg;
      } else if (!arg.startsWith('-')) {
        // Tentar adicionar .bot se não tiver extensão
        opcoes.arquivo = arg.endsWith('.bot') ? arg : `${arg}.bot`;
      }
    }
  }

  return opcoes;
}

function encontrarArquivo(nomeArquivo) {
  // Normalizar o caminho
  const nomeNormalizado = nomeArquivo.replace(/\\/g, '/');
  
  // Tentar encontrar o arquivo em vários locais
  const possiveisCaminhos = [
    nomeNormalizado,
    path.resolve(nomeNormalizado),
    path.join(process.cwd(), nomeNormalizado),
    path.join(process.cwd(), 'scripts', nomeNormalizado),
    path.join(process.cwd(), 'scripts', 'exemplos', nomeNormalizado),
    path.join(__dirname, '..', nomeNormalizado),
    path.join(__dirname, '..', 'scripts', nomeNormalizado),
    path.join(__dirname, '..', 'scripts', 'exemplos', nomeNormalizado),
  ];

  // Se não termina com .bot, adicionar variantes
  if (!nomeNormalizado.endsWith('.bot')) {
    const comExtensao = `${nomeNormalizado}.bot`;
    possiveisCaminhos.push(
      comExtensao,
      path.resolve(comExtensao),
      path.join(process.cwd(), comExtensao),
      path.join(process.cwd(), 'scripts', comExtensao),
      path.join(process.cwd(), 'scripts', 'exemplos', comExtensao),
      path.join(__dirname, '..', comExtensao),
      path.join(__dirname, '..', 'scripts', comExtensao),
      path.join(__dirname, '..', 'scripts', 'exemplos', comExtensao)
    );
  }

  for (const caminho of possiveisCaminhos) {
    try {
      if (fs.existsSync(caminho)) {
        const stats = fs.statSync(caminho);
        if (stats.isFile()) {
          return path.resolve(caminho);
        }
      }
    } catch (e) {
      // Continuar tentando
    }
  }

  return null;
}

function listarArquivosBot(verbose = false) {
  const arquivosDisponiveis = [];
  const diretorios = [
    process.cwd(),
    path.join(process.cwd(), 'scripts'),
    path.join(process.cwd(), 'scripts', 'exemplos'),
    path.join(__dirname, '..'),
    path.join(__dirname, '..', 'scripts'),
    path.join(__dirname, '..', 'scripts', 'exemplos')
  ];
  
  const diretoriosVistos = new Set();
  
  diretorios.forEach(dir => {
    try {
      const dirResolvido = path.resolve(dir);
      
      if (diretoriosVistos.has(dirResolvido)) return;
      diretoriosVistos.add(dirResolvido);
      
      if (fs.existsSync(dirResolvido)) {
        const stats = fs.statSync(dirResolvido);
        if (stats.isDirectory()) {
          const arquivos = fs.readdirSync(dirResolvido).filter(f => f.endsWith('.bot'));
          if (arquivos.length > 0) {
            arquivosDisponiveis.push({ 
              dir: dirResolvido, 
              dirRelativo: path.relative(process.cwd(), dirResolvido) || '.',
              arquivos 
            });
          }
        }
      }
    } catch (e) {
      if (verbose) {
        console.log(`${cores.cinza}[Debug] Erro ao ler ${dir}: ${e.message}${cores.reset}`);
      }
    }
  });

  return arquivosDisponiveis;
}

async function main() {
  exibirBanner();

  const opcoes = parseArgs();

  if (!opcoes.arquivo) {
    console.log(`${cores.vermelho}Erro: Nenhum arquivo .bot especificado${cores.reset}`);
    console.log(`${cores.amarelo}Dica: Use 'node src/cli.js arquivo.bot' ou 'node src/cli.js --help' para ver as opções${cores.reset}\n`);
    
    // Listar arquivos .bot disponíveis
    const arquivosDisponiveis = listarArquivosBot();

    if (arquivosDisponiveis.length > 0) {
      console.log(`${cores.verde}Arquivos .bot disponíveis:${cores.reset}\n`);
      arquivosDisponiveis.forEach(({ dirRelativo, arquivos }) => {
        console.log(`  ${cores.ciano}${dirRelativo}/${cores.reset}`);
        arquivos.forEach(arq => {
          const caminhoRelativo = dirRelativo === '.' ? arq : `${dirRelativo}/${arq}`;
          console.log(`    ${cores.amarelo}→${cores.reset} ${arq}`);
          console.log(`      ${cores.cinza}Execute: node src/cli.js ${caminhoRelativo}${cores.reset}`);
        });
        console.log('');
      });
    } else {
      console.log(`${cores.amarelo}Nenhum arquivo .bot encontrado.${cores.reset}`);
      console.log(`${cores.cinza}Crie um arquivo .bot ou veja os exemplos em scripts/exemplos/${cores.reset}\n`);
    }
    
    process.exit(1);
  }

  // Debug: mostrar o que está sendo procurado
  if (opcoes.verbose) {
    console.log(`${cores.cinza}[Debug] Procurando arquivo: ${opcoes.arquivo}${cores.reset}`);
    console.log(`${cores.cinza}[Debug] Diretório atual: ${process.cwd()}${cores.reset}`);
  }

  // Encontrar o arquivo
  const caminhoArquivo = encontrarArquivo(opcoes.arquivo);
  
  if (!caminhoArquivo) {
    console.log(`${cores.vermelho}✗ Erro: Arquivo '${opcoes.arquivo}' não encontrado${cores.reset}\n`);
    
    // Mostrar debug detalhado
    console.log(`${cores.amarelo}Informações de debug:${cores.reset}`);
    console.log(`  ${cores.cinza}→ Arquivo solicitado: ${opcoes.arquivo}${cores.reset}`);
    console.log(`  ${cores.cinza}→ Diretório de trabalho: ${process.cwd()}${cores.reset}`);
    console.log(`  ${cores.cinza}→ Diretório do CLI: ${__dirname}${cores.reset}\n`);
    
    console.log(`${cores.amarelo}Locais pesquisados:${cores.reset}`);
    const tentativas = [
      opcoes.arquivo,
      path.resolve(opcoes.arquivo),
      path.join(process.cwd(), opcoes.arquivo),
      path.join(process.cwd(), 'scripts', opcoes.arquivo),
      path.join(process.cwd(), 'scripts', 'exemplos', opcoes.arquivo)
    ];
    
    tentativas.forEach(t => {
      const existe = fs.existsSync(t);
      const simbolo = existe ? '✓' : '✗';
      const cor = existe ? cores.verde : cores.cinza;
      console.log(`  ${cor}${simbolo}${cores.reset} ${t}`);
    });
    
    console.log('');
    
    // Sugerir arquivos similares
    const arquivosDisponiveis = listarArquivosBot();
    if (arquivosDisponiveis.length > 0) {
      console.log(`${cores.verde}Arquivos .bot disponíveis:${cores.reset}`);
      arquivosDisponiveis.forEach(({ dirRelativo, arquivos }) => {
        arquivos.forEach(arq => {
          const caminhoRelativo = dirRelativo === '.' ? arq : `${dirRelativo}/${arq}`;
          console.log(`  ${cores.amarelo}→${cores.reset} ${caminhoRelativo}`);
        });
      });
      console.log('');
    }
    
    process.exit(1);
  }

  if (opcoes.verbose) {
    console.log(`${cores.cinza}[Debug] Arquivo encontrado: ${caminhoArquivo}${cores.reset}\n`);
  }

  opcoes.arquivo = caminhoArquivo;

  if (!opcoes.token) {
    console.log(`${cores.vermelho}Erro: Token do Discord não especificado${cores.reset}`);
    console.log(`${cores.amarelo}Solução: Use --token <TOKEN> ou defina DISCORD_TOKEN no arquivo .env${cores.reset}`);
    console.log(`${cores.cinza}Exemplo: node src/cli.js ${path.basename(opcoes.arquivo)} --token SEU_TOKEN${cores.reset}\n`);
    process.exit(1);
  }

  console.log(`${cores.azul}[CBD]${cores.reset} Carregando script: ${cores.amarelo}${path.basename(opcoes.arquivo)}${cores.reset}`);
  if (opcoes.verbose) {
    console.log(`${cores.azul}[CBD]${cores.reset} Caminho: ${cores.cinza}${opcoes.arquivo}${cores.reset}`);
  }
  console.log('');

  try {
    // Ler arquivo
    const codigo = fs.readFileSync(opcoes.arquivo, 'utf8');

    if (opcoes.verbose) {
      console.log(`${cores.azul}[CBD]${cores.reset} Código carregado (${codigo.length} caracteres)`);
    }

    // Lexer: Análise léxica
    console.log(`${cores.azul}[CBD]${cores.reset} Fase 1: Análise léxica...`);
    const lexer = new Lexer(codigo);
    const tokens = lexer.tokenizar();

    if (opcoes.verbose) {
      console.log(`${cores.azul}[CBD]${cores.reset} Tokens gerados: ${tokens.length}`);
    }

    // Parser: Análise sintática
    console.log(`${cores.azul}[CBD]${cores.reset} Fase 2: Análise sintática...`);
    const parser = new Parser(tokens);
    const ast = parser.parse();

    if (opcoes.verbose) {
      console.log(`${cores.azul}[CBD]${cores.reset} AST gerada com ${ast.declaracoes.length} declarações`);
    }

    // Runtime: Execução
    console.log(`${cores.azul}[CBD]${cores.reset} Fase 3: Iniciando execução...`);
    const runtime = new Runtime(ast, opcoes);
    
    await runtime.executar(opcoes.token);

    console.log(`\n${cores.verde}✓ Bot iniciado com sucesso!${cores.reset}\n`);

    if (opcoes.verbose) {
      const stats = runtime.obterEstatisticas();
      console.log(`${cores.azul}[CBD]${cores.reset} Estatísticas:`);
      console.log(`  - Eventos registrados: ${stats.eventos}`);
      console.log(`  - Variáveis: ${stats.variaveis}`);
      console.log(`  - Storage: ${stats.storage.totalChaves} chaves`);
      console.log('');
    }

    console.log(`${cores.cinza}Pressione Ctrl+C para encerrar o bot${cores.reset}\n`);

    // Manter o processo vivo
    process.on('SIGINT', () => {
      console.log(`\n${cores.amarelo}[CBD]${cores.reset} Encerrando bot...`);
      runtime.client.destroy();
      console.log(`${cores.verde}✓ Bot encerrado${cores.reset}\n`);
      process.exit(0);
    });

  } catch (erro) {
    console.error(`\n${cores.vermelho}[ERRO]${cores.reset} ${formatarErro(erro, opcoes.verbose)}\n`);
    process.exit(1);
  }
}

// Executar CLI
main().catch(erro => {
  console.error(`${cores.vermelho}[ERRO FATAL]${cores.reset}`, erro);
  process.exit(1);
});