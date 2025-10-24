const { 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle
} = require('discord.js');

// Criar embed
async function criarEmbed(runtime, args) {
  const embed = new EmbedBuilder();

  // Args pode ser um objeto com propriedades ou argumentos individuais
  if (typeof args[0] === 'object') {
    const props = args[0];
    
    if (props.titulo) embed.setTitle(props.titulo);
    if (props.descricao) embed.setDescription(props.descricao);
    if (props.cor) embed.setColor(props.cor);
    if (props.autor) embed.setAuthor({ name: props.autor });
    if (props.rodape) embed.setFooter({ text: props.rodape });
    if (props.imagem) embed.setImage(props.imagem);
    if (props.thumbnail) embed.setThumbnail(props.thumbnail);
    if (props.url) embed.setURL(props.url);
    if (props.timestamp) embed.setTimestamp();
    
    if (props.campos && Array.isArray(props.campos)) {
      props.campos.forEach(campo => {
        embed.addFields({
          name: campo.nome || 'Campo',
          value: campo.valor || 'Valor',
          inline: campo.inline || false
        });
      });
    }
  } else {
    // Argumentos individuais: titulo, descricao, cor
    if (args[0]) embed.setTitle(args[0]);
    if (args[1]) embed.setDescription(args[1]);
    if (args[2]) embed.setColor(args[2]);
  }

  runtime.embedAtual = embed;
  return embed;
}

// Adicionar campo ao embed
async function adicionarCampo(runtime, args) {
  if (!runtime.embedAtual) {
    throw new Error('Nenhum embed ativo para adicionar campo');
  }

  const nome = args[0];
  const valor = args[1];
  const inline = args[2] === 'true' || args[2] === true;

  if (!nome || !valor) {
    throw new Error('Nome e valor do campo são obrigatórios');
  }

  runtime.embedAtual.addFields({
    name: nome,
    value: valor,
    inline: inline
  });
}

// Criar botão
async function criarBotao(runtime, args) {
  const label = args[0];
  const customId = args[1] || `btn_${Date.now()}`;
  const estilo = args[2] || 'Primary';
  const emoji = args[3] || null;

  if (!label) {
    throw new Error('Label do botão não especificado');
  }

  const estilosMap = {
    'Primary': ButtonStyle.Primary,
    'Primario': ButtonStyle.Primary,
    'Secondary': ButtonStyle.Secondary,
    'Secundario': ButtonStyle.Secondary,
    'Success': ButtonStyle.Success,
    'Sucesso': ButtonStyle.Success,
    'Danger': ButtonStyle.Danger,
    'Perigo': ButtonStyle.Danger,
    'Link': ButtonStyle.Link
  };

  const buttonStyle = estilosMap[estilo] || ButtonStyle.Primary;

  const botao = new ButtonBuilder()
    .setLabel(label)
    .setStyle(buttonStyle);

  if (buttonStyle !== ButtonStyle.Link) {
    botao.setCustomId(customId);
  } else {
    // Para botões Link, customId é na verdade a URL
    botao.setURL(customId);
  }

  if (emoji) {
    botao.setEmoji(emoji);
  }

  // Adicionar botão à linha de componentes
  if (!runtime.componentesAtuais) {
    runtime.componentesAtuais = [];
  }

  // Verificar se já existe uma ActionRow, senão criar uma nova
  let ultimaRow = runtime.componentesAtuais[runtime.componentesAtuais.length - 1];
  
  if (!ultimaRow || ultimaRow.components.length >= 5) {
    ultimaRow = new ActionRowBuilder();
    runtime.componentesAtuais.push(ultimaRow);
  }

  ultimaRow.addComponents(botao);
  
  return botao;
}

// Criar menu de seleção
async function criarMenu(runtime, args) {
  const customId = args[0] || `menu_${Date.now()}`;
  const placeholder = args[1] || 'Selecione uma opção';
  const opcoes = args[2]; // Array de opções

  if (!Array.isArray(opcoes) || opcoes.length === 0) {
    throw new Error('Opções do menu devem ser um array não vazio');
  }

  const menu = new StringSelectMenuBuilder()
    .setCustomId(customId)
    .setPlaceholder(placeholder);

  const opcoesFormatadas = opcoes.map((opcao, index) => {
    if (typeof opcao === 'string') {
      return {
        label: opcao,
        value: `opcao_${index}`,
        description: ''
      };
    }
    return {
      label: opcao.label || opcao.nome || `Opção ${index}`,
      value: opcao.value || opcao.valor || `opcao_${index}`,
      description: opcao.description || opcao.descricao || '',
      emoji: opcao.emoji || null
    };
  });

  menu.addOptions(opcoesFormatadas);

  // Adicionar menu à linha de componentes
  if (!runtime.componentesAtuais) {
    runtime.componentesAtuais = [];
  }

  const row = new ActionRowBuilder().addComponents(menu);
  runtime.componentesAtuais.push(row);

  return menu;
}

// Criar modal
async function criarModal(runtime, args) {
  const customId = args[0] || `modal_${Date.now()}`;
  const titulo = args[1] || 'Modal';
  const campos = args[2] || []; // Array de campos

  const modal = new ModalBuilder()
    .setCustomId(customId)
    .setTitle(titulo);

  if (!Array.isArray(campos)) {
    throw new Error('Campos do modal devem ser um array');
  }

  campos.forEach((campo, index) => {
    const input = new TextInputBuilder()
      .setCustomId(campo.id || `input_${index}`)
      .setLabel(campo.label || campo.nome || `Campo ${index}`)
      .setStyle(campo.paragrafo ? TextInputStyle.Paragraph : TextInputStyle.Short);

    if (campo.placeholder) input.setPlaceholder(campo.placeholder);
    if (campo.obrigatorio !== undefined) input.setRequired(campo.obrigatorio);
    if (campo.valorPadrao) input.setValue(campo.valorPadrao);
    if (campo.minLength) input.setMinLength(campo.minLength);
    if (campo.maxLength) input.setMaxLength(campo.maxLength);

    const row = new ActionRowBuilder().addComponents(input);
    modal.addComponents(row);
  });

  runtime.modalAtual = modal;
  return modal;
}

// Mostrar modal (usado em interações)
async function mostrarModal(runtime, args) {
  const { contexto } = runtime;
  
  if (!runtime.modalAtual) {
    throw new Error('Nenhum modal criado para mostrar');
  }

  if (!contexto.interacao) {
    throw new Error('Modais só podem ser mostrados em interações');
  }

  await contexto.interacao.showModal(runtime.modalAtual);
  runtime.modalAtual = null;
}

// Limpar componentes
async function limparComponentes(runtime, args) {
  runtime.componentesAtuais = [];
  runtime.embedAtual = null;
  runtime.modalAtual = null;
}

module.exports = {
  criarEmbed,
  adicionarCampo,
  criarBotao,
  criarMenu,
  criarModal,
  mostrarModal,
  limparComponentes
};