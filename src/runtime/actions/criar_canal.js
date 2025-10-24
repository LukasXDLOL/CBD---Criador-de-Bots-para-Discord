/**
 * AÇÕES: GERENCIAMENTO DE CANAIS
 * Criar, deletar e modificar canais
 */

const { ChannelType, PermissionFlagsBits } = require('discord.js');

// Criar canal de texto
async function criarCanal(runtime, args) {
  const { contexto } = runtime;
  const servidor = contexto.servidor;

  if (!servidor) {
    throw new Error('Comando deve ser usado em um servidor');
  }

  const nomeCanal = args[0];
  
  if (!nomeCanal) {
    throw new Error('Nome do canal não especificado');
  }

  const opcoes = {
    name: nomeCanal,
    type: ChannelType.GuildText
  };

  // Argumentos opcionais
  if (args[1]) {
    opcoes.topic = args[1]; // Tópico do canal
  }

  const canal = await servidor.channels.create(opcoes);
  
  runtime.contexto.ultimoCanalCriado = canal;
  return canal;
}

// Deletar canal
async function deletarCanal(runtime, args) {
  const { contexto } = runtime;
  const nomeCanal = args[0];

  if (!nomeCanal) {
    // Deleta o canal atual se nenhum nome for fornecido
    if (contexto.canal && contexto.canal.delete) {
      await contexto.canal.delete();
      return;
    }
    throw new Error('Nenhum canal especificado para deletar');
  }

  const servidor = contexto.servidor;
  if (!servidor) {
    throw new Error('Comando deve ser usado em um servidor');
  }

  const canal = servidor.channels.cache.find(
    ch => ch.name.toLowerCase() === nomeCanal.toLowerCase()
  );

  if (!canal) {
    throw new Error(`Canal '${nomeCanal}' não encontrado`);
  }

  await canal.delete();
}

// Criar categoria
async function criarCategoria(runtime, args) {
  const { contexto } = runtime;
  const servidor = contexto.servidor;

  if (!servidor) {
    throw new Error('Comando deve ser usado em um servidor');
  }

  const nomeCategoria = args[0];
  
  if (!nomeCategoria) {
    throw new Error('Nome da categoria não especificado');
  }

  const categoria = await servidor.channels.create({
    name: nomeCategoria,
    type: ChannelType.GuildCategory
  });

  runtime.contexto.ultimaCategoriaCriada = categoria;
  return categoria;
}

// Criar canal de voz
async function criarCanalVoz(runtime, args) {
  const { contexto } = runtime;
  const servidor = contexto.servidor;

  if (!servidor) {
    throw new Error('Comando deve ser usado em um servidor');
  }

  const nomeCanal = args[0];
  const limiteUsuarios = args[1] ? parseInt(args[1]) : 0;
  
  if (!nomeCanal) {
    throw new Error('Nome do canal de voz não especificado');
  }

  const opcoes = {
    name: nomeCanal,
    type: ChannelType.GuildVoice
  };

  if (limiteUsuarios > 0) {
    opcoes.userLimit = Math.min(limiteUsuarios, 99);
  }

  const canal = await servidor.channels.create(opcoes);
  
  runtime.contexto.ultimoCanalCriado = canal;
  return canal;
}

// Criar fórum
async function criarForum(runtime, args) {
  const { contexto } = runtime;
  const servidor = contexto.servidor;

  if (!servidor) {
    throw new Error('Comando deve ser usado em um servidor');
  }

  const nomeForum = args[0];
  
  if (!nomeForum) {
    throw new Error('Nome do fórum não especificado');
  }

  const forum = await servidor.channels.create({
    name: nomeForum,
    type: ChannelType.GuildForum
  });

  runtime.contexto.ultimoCanalCriado = forum;
  return forum;
}

// Modificar permissões do canal
async function modificarPermissoes(runtime, args) {
  const { contexto } = runtime;
  const canal = contexto.canal || contexto.ultimoCanalCriado;

  if (!canal || !canal.permissionOverwrites) {
    throw new Error('Nenhum canal disponível para modificar permissões');
  }

  const idAlvo = args[0]; // ID do cargo ou usuário
  const permissao = args[1]; // Nome da permissão
  const permitir = args[2] !== 'false'; // true ou false

  if (!idAlvo || !permissao) {
    throw new Error('ID e permissão devem ser especificados');
  }

  const permissoes = {};
  permissoes[permissao] = permitir;

  await canal.permissionOverwrites.edit(idAlvo, permissoes);
}

// Renomear canal
async function renomearCanal(runtime, args) {
  const { contexto } = runtime;
  const canal = contexto.canal;
  const novoNome = args[0];

  if (!canal) {
    throw new Error('Nenhum canal disponível para renomear');
  }

  if (!novoNome) {
    throw new Error('Novo nome não especificado');
  }

  await canal.setName(novoNome);
}

// Definir tópico do canal
async function definirTopico(runtime, args) {
  const { contexto } = runtime;
  const canal = contexto.canal;
  const topico = args[0];

  if (!canal || !canal.setTopic) {
    throw new Error('Nenhum canal de texto disponível');
  }

  await canal.setTopic(topico || '');
}

// Definir slowmode
async function definirSlowmode(runtime, args) {
  const { contexto } = runtime;
  const canal = contexto.canal;
  const segundos = parseInt(args[0]) || 0;

  if (!canal || !canal.setRateLimitPerUser) {
    throw new Error('Nenhum canal de texto disponível');
  }

  if (segundos < 0 || segundos > 21600) {
    throw new Error('Slowmode deve estar entre 0 e 21600 segundos (6 horas)');
  }

  await canal.setRateLimitPerUser(segundos);
}

module.exports = {
  criarCanal,
  deletarCanal,
  criarCategoria,
  criarCanalVoz,
  criarForum,
  modificarPermissoes,
  renomearCanal,
  definirTopico,
  definirSlowmode
};