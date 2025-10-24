// enviar

const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, StringSelectMenuBuilder } = require('discord.js');

// Substituir placeholders na mensagem
function substituirPlaceholders(texto, contexto) {
  if (!texto) return texto;

  const { usuario, canal, servidor, mensagem } = contexto;

  let resultado = texto;

  // Placeholders de usuário
  if (usuario) {
    resultado = resultado.replace(/{usuario}/g, usuario.username);
    resultado = resultado.replace(/{usuario_id}/g, usuario.id);
    resultado = resultado.replace(/{usuario_tag}/g, usuario.tag || usuario.username);
    resultado = resultado.replace(/{usuario_mencao}/g, `<@${usuario.id}>`);
  }

  // Placeholders de canal
  if (canal) {
    resultado = resultado.replace(/{canal}/g, canal.name || 'DM');
    resultado = resultado.replace(/{canal_id}/g, canal.id);
    resultado = resultado.replace(/{canal_mencao}/g, `<#${canal.id}>`);
  }

  // Placeholders de servidor
  if (servidor) {
    resultado = resultado.replace(/{servidor}/g, servidor.name);
    resultado = resultado.replace(/{servidor_id}/g, servidor.id);
    resultado = resultado.replace(/{membros}/g, servidor.memberCount || 0);
  }

  // Placeholders de mensagem
  if (mensagem) {
    resultado = resultado.replace(/{mensagem}/g, mensagem.content || '');
  }

  return resultado;
}

// Enviar mensagem no canal atual
async function enviar(runtime, args) {
  const { contexto } = runtime;
  const canal = contexto.canal;

  if (!canal) {
    throw new Error('Nenhum canal disponível para enviar mensagem');
  }

  let conteudo = args[0] || '';
  conteudo = substituirPlaceholders(conteudo, contexto);

  const opcoes = { content: conteudo };

  // Adicionar embed se existir no contexto
  if (runtime.embedAtual) {
    opcoes.embeds = [runtime.embedAtual];
    runtime.embedAtual = null;
  }

  // Adicionar componentes se existirem
  if (runtime.componentesAtuais && runtime.componentesAtuais.length > 0) {
    opcoes.components = runtime.componentesAtuais;
    runtime.componentesAtuais = [];
  }

  await canal.send(opcoes);
}

// Enviar no primeiro canal de texto disponível
async function enviarGeral(runtime, args) {
  const { client } = runtime;
  
  let conteudo = args[0] || '';
  
  // Tenta enviar em todos os servidores
  for (const guild of client.guilds.cache.values()) {
    const canal = guild.channels.cache.find(
      ch => ch.type === 0 && ch.permissionsFor(guild.members.me).has('SendMessages')
    );

    if (canal) {
      conteudo = substituirPlaceholders(conteudo, { servidor: guild });
      
      const opcoes = { content: conteudo };

      if (runtime.embedAtual) {
        opcoes.embeds = [runtime.embedAtual];
      }

      if (runtime.componentesAtuais && runtime.componentesAtuais.length > 0) {
        opcoes.components = runtime.componentesAtuais;
      }

      await canal.send(opcoes);
    }
  }

  runtime.embedAtual = null;
  runtime.componentesAtuais = [];
}

// Enviar mensagem privada
async function enviarPrivado(runtime, args) {
  const { contexto } = runtime;
  const usuario = contexto.usuario;

  if (!usuario) {
    throw new Error('Nenhum usuário disponível para enviar DM');
  }

  let conteudo = args[0] || '';
  conteudo = substituirPlaceholders(conteudo, contexto);

  const opcoes = { content: conteudo };

  if (runtime.embedAtual) {
    opcoes.embeds = [runtime.embedAtual];
    runtime.embedAtual = null;
  }

  if (runtime.componentesAtuais && runtime.componentesAtuais.length > 0) {
    opcoes.components = runtime.componentesAtuais;
    runtime.componentesAtuais = [];
  }

  try {
    await usuario.send(opcoes);
  } catch (erro) {
    throw new Error(`Não foi possível enviar DM para ${usuario.username}: ${erro.message}`);
  }
}

// Responder a mensagem/interação
async function responder(runtime, args) {
  const { contexto } = runtime;
  
  let conteudo = args[0] || '';
  conteudo = substituirPlaceholders(conteudo, contexto);

  const opcoes = { content: conteudo };

  if (runtime.embedAtual) {
    opcoes.embeds = [runtime.embedAtual];
    runtime.embedAtual = null;
  }

  if (runtime.componentesAtuais && runtime.componentesAtuais.length > 0) {
    opcoes.components = runtime.componentesAtuais;
    runtime.componentesAtuais = [];
  }

  // Se for interação
  if (contexto.interacao) {
    if (contexto.interacao.replied || contexto.interacao.deferred) {
      await contexto.interacao.followUp(opcoes);
    } else {
      await contexto.interacao.reply(opcoes);
    }
  }
  // Se for mensagem normal
  else if (contexto.mensagem) {
    await contexto.mensagem.reply(opcoes);
  }
  // Fallback para canal
  else if (contexto.canal) {
    await contexto.canal.send(opcoes);
  }
}

// Editar mensagem
async function editar(runtime, args) {
  const { contexto } = runtime;
  const mensagem = contexto.mensagem || contexto.ultimaMensagemEnviada;

  if (!mensagem || !mensagem.edit) {
    throw new Error('Nenhuma mensagem disponível para editar');
  }

  let conteudo = args[0] || '';
  conteudo = substituirPlaceholders(conteudo, contexto);

  await mensagem.edit({ content: conteudo });
}

// Deletar mensagem
async function deletar(runtime, args) {
  const { contexto } = runtime;
  const mensagem = contexto.mensagem;

  if (!mensagem || !mensagem.delete) {
    throw new Error('Nenhuma mensagem disponível para deletar');
  }

  await mensagem.delete();
}

// Reagir a mensagem
async function reagir(runtime, args) {
  const { contexto } = runtime;
  const mensagem = contexto.mensagem;
  const emoji = args[0];

  if (!mensagem || !mensagem.react) {
    throw new Error('Nenhuma mensagem disponível para reagir');
  }

  if (!emoji) {
    throw new Error('Nenhum emoji especificado');
  }

  await mensagem.react(emoji);
}

module.exports = {
  enviar,
  enviarGeral,
  enviarPrivado,
  responder,
  editar,
  deletar,
  reagir,
  substituirPlaceholders
};