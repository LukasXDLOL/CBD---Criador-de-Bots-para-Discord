/**
 * AÇÕES: GERENCIAMENTO DE SERVIDOR
 * Cargos, membros, moderação
 */

const { PermissionFlagsBits } = require('discord.js');

// Criar cargo
async function criarCargo(runtime, args) {
  const { contexto } = runtime;
  const servidor = contexto.servidor;

  if (!servidor) {
    throw new Error('Comando deve ser usado em um servidor');
  }

  const nomeCargo = args[0];
  const cor = args[1] || null;
  
  if (!nomeCargo) {
    throw new Error('Nome do cargo não especificado');
  }

  const opcoes = { name: nomeCargo };
  
  if (cor) {
    opcoes.color = cor.replace('#', '');
  }

  const cargo = await servidor.roles.create(opcoes);
  runtime.contexto.ultimoCargoCriado = cargo;
  return cargo;
}

// Dar cargo a membro
async function darCargo(runtime, args) {
  const { contexto } = runtime;
  const servidor = contexto.servidor;
  const usuario = contexto.usuario;

  if (!servidor) {
    throw new Error('Comando deve ser usado em um servidor');
  }

  const nomeCargo = args[0];
  
  if (!nomeCargo) {
    throw new Error('Nome do cargo não especificado');
  }

  const cargo = servidor.roles.cache.find(
    r => r.name.toLowerCase() === nomeCargo.toLowerCase()
  );

  if (!cargo) {
    throw new Error(`Cargo '${nomeCargo}' não encontrado`);
  }

  const membro = servidor.members.cache.get(usuario.id);
  
  if (!membro) {
    throw new Error('Membro não encontrado no servidor');
  }

  await membro.roles.add(cargo);
}

// Remover cargo de membro
async function removerCargo(runtime, args) {
  const { contexto } = runtime;
  const servidor = contexto.servidor;
  const usuario = contexto.usuario;

  if (!servidor) {
    throw new Error('Comando deve ser usado em um servidor');
  }

  const nomeCargo = args[0];
  
  if (!nomeCargo) {
    throw new Error('Nome do cargo não especificado');
  }

  const cargo = servidor.roles.cache.find(
    r => r.name.toLowerCase() === nomeCargo.toLowerCase()
  );

  if (!cargo) {
    throw new Error(`Cargo '${nomeCargo}' não encontrado`);
  }

  const membro = servidor.members.cache.get(usuario.id);
  
  if (!membro) {
    throw new Error('Membro não encontrado no servidor');
  }

  await membro.roles.remove(cargo);
}

// Banir usuário
async function banir(runtime, args) {
  const { contexto } = runtime;
  const servidor = contexto.servidor;
  const usuario = contexto.usuario;

  if (!servidor) {
    throw new Error('Comando deve ser usado em um servidor');
  }

  const motivo = args[0] || 'Sem motivo especificado';
  const diasDeletar = args[1] ? parseInt(args[1]) : 0;

  const membro = servidor.members.cache.get(usuario.id);
  
  if (!membro) {
    throw new Error('Membro não encontrado no servidor');
  }

  await servidor.members.ban(usuario.id, {
    reason: motivo,
    deleteMessageSeconds: diasDeletar * 86400
  });
}

// Expulsar usuário
async function expulsar(runtime, args) {
  const { contexto } = runtime;
  const servidor = contexto.servidor;
  const usuario = contexto.usuario;

  if (!servidor) {
    throw new Error('Comando deve ser usado em um servidor');
  }

  const motivo = args[0] || 'Sem motivo especificado';

  const membro = servidor.members.cache.get(usuario.id);
  
  if (!membro) {
    throw new Error('Membro não encontrado no servidor');
  }

  await membro.kick(motivo);
}

// Timeout em usuário
async function timeout(runtime, args) {
  const { contexto } = runtime;
  const servidor = contexto.servidor;
  const usuario = contexto.usuario;

  if (!servidor) {
    throw new Error('Comando deve ser usado em um servidor');
  }

  const duracao = args[0]; // Ex: "10m", "1h"
  const motivo = args[1] || 'Sem motivo especificado';

  const membro = servidor.members.cache.get(usuario.id);
  
  if (!membro) {
    throw new Error('Membro não encontrado no servidor');
  }

  // Converter duração para ms
  const { parseTempo } = require('./esperar');
  const ms = parseTempo(duracao);

  await membro.timeout(ms, motivo);
}

// Remover timeout
async function removerTimeout(runtime, args) {
  const { contexto } = runtime;
  const servidor = contexto.servidor;
  const usuario = contexto.usuario;

  if (!servidor) {
    throw new Error('Comando deve ser usado em um servidor');
  }

  const membro = servidor.members.cache.get(usuario.id);
  
  if (!membro) {
    throw new Error('Membro não encontrado no servidor');
  }

  await membro.timeout(null);
}

// Mudar nickname
async function mudarNickname(runtime, args) {
  const { contexto } = runtime;
  const servidor = contexto.servidor;
  const usuario = contexto.usuario;

  if (!servidor) {
    throw new Error('Comando deve ser usado em um servidor');
  }

  const novoNick = args[0];

  const membro = servidor.members.cache.get(usuario.id);
  
  if (!membro) {
    throw new Error('Membro não encontrado no servidor');
  }

  await membro.setNickname(novoNick);
}

// Criar emoji
async function criarEmoji(runtime, args) {
  const { contexto } = runtime;
  const servidor = contexto.servidor;

  if (!servidor) {
    throw new Error('Comando deve ser usado em um servidor');
  }

  const nomeEmoji = args[0];
  const urlImagem = args[1];
  
  if (!nomeEmoji || !urlImagem) {
    throw new Error('Nome e URL da imagem devem ser especificados');
  }

  const emoji = await servidor.emojis.create({
    attachment: urlImagem,
    name: nomeEmoji
  });

  return emoji;
}

// Criar webhook
async function criarWebhook(runtime, args) {
  const { contexto } = runtime;
  const canal = contexto.canal;

  if (!canal || !canal.createWebhook) {
    throw new Error('Canal inválido para criar webhook');
  }

  const nomeWebhook = args[0];
  
  if (!nomeWebhook) {
    throw new Error('Nome do webhook não especificado');
  }

  const webhook = await canal.createWebhook({
    name: nomeWebhook
  });

  runtime.contexto.ultimoWebhook = webhook;
  return webhook;
}

module.exports = {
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
};