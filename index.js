const { 
  Client, 
  GatewayIntentBits, 
  EmbedBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  ActionRowBuilder, 
  ModalBuilder, 
  TextInputBuilder, 
  TextInputStyle, 
  Events 
} = require('discord.js');
const config = require('./config.json');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds, 
    GatewayIntentBits.GuildMembers, 
    GatewayIntentBits.GuildMessages, 
    GatewayIntentBits.MessageContent
  ]
});

// 🌌 Presencia corporativa
client.once('ready', () => {
  console.log(`💠 CRYPTA BOT operativo como ${client.user.tag}`);
  client.user.setPresence({
    activities: [{ name: "Verificando usuarios | CRYPTA SYSTEM", type: 3 }],
    status: "online"
  });
});

// 🧩 Comando principal
client.on('messageCreate', async message => {
  if (!message.content.startsWith('!verificacion')) return;
  if (!message.member.permissions.has('Administrator')) return;

  const embed = new EmbedBuilder()
    .setColor('#0A0F1E')
    .setTitle('💠 CRYPTA ACCESS SYSTEM')
    .setDescription(
      `**Bienvenido a la Red Corporativa de CRYPTA.**  
      Para acceder a los canales internos, debes validar tu identidad.  
      Este proceso garantiza seguridad y autenticidad dentro del ecosistema.`
    )
    .setImage('https://i.pinimg.com/originals/0c/d4/84/0cd48407f26c66a293a9d3c91974bfc2.gif')
    .addFields(
      { name: '📋 Procedimiento:', value: 'Presiona el botón **"Iniciar Verificación"** para continuar.', inline: false },
      { name: '🛰️ Sistema:', value: 'CRYPTA Verification AI v2.7', inline: true }
    )
    .setFooter({ text: 'CRYPTA ORGANIZATION — Seguridad Corporativa', iconURL: message.guild.iconURL() });

  const boton = new ButtonBuilder()
    .setCustomId('verificar')
    .setLabel('🚀 Iniciar Verificación')
    .setStyle(ButtonStyle.Primary);

  const row = new ActionRowBuilder().addComponents(boton);
  await message.channel.send({ embeds: [embed], components: [row] });
});

// 🧬 Etapa 1: Selección de identidad
client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isButton()) return;

  if (interaction.customId === 'verificar') {
    const embedSexo = new EmbedBuilder()
      .setColor('#111827')
      .setTitle('🧬 Selección de Identidad')
      .setDescription(
        `Selecciona tu identidad para continuar con la validación.\n
        Esta información se usará para asignar tu rol de acceso.`
      )
      .setFooter({ text: 'CRYPTA Secure Access System' });

    const btnHombre = new ButtonBuilder()
      .setCustomId('sexo_hombre')
      .setLabel('🧑 Identidad Masculina')
      .setStyle(ButtonStyle.Secondary);

    const btnMujer = new ButtonBuilder()
      .setCustomId('sexo_mujer')
      .setLabel('👩 Identidad Femenina')
      .setStyle(ButtonStyle.Secondary);

    const row = new ActionRowBuilder().addComponents(btnHombre, btnMujer);
    await interaction.reply({ embeds: [embedSexo], components: [row], ephemeral: true });
  }

  // Modal personalizado según identidad
  if (interaction.customId === 'sexo_hombre' || interaction.customId === 'sexo_mujer') {
    const sexoElegido = interaction.customId === 'sexo_hombre' ? 'Masculina' : 'Femenina';

    const modal = new ModalBuilder()
      .setCustomId(`modalVerificacion_${sexoElegido}`)
      .setTitle('🔐 Validación de Identidad — CRYPTA');

    const edad = new TextInputBuilder()
      .setCustomId('edad')
      .setLabel('🎂 Edad (Ejemplo: 18 o 25)')
      .setPlaceholder('Introduce tu edad')
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    const contacto = new TextInputBuilder()
      .setCustomId('contacto')
      .setLabel('📞 Correo o contacto oficial')
      .setPlaceholder('Ejemplo: nombre@crypta.org o +1 849...')
      .setStyle(TextInputStyle.Short)
      .setRequired(true);

    const row1 = new ActionRowBuilder().addComponents(edad);
    const row2 = new ActionRowBuilder().addComponents(contacto);

    modal.addComponents(row1, row2);
    await interaction.showModal(modal);
  }
});

// 🧾 Etapa 2: Asignación y confirmación
client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isModalSubmit()) return;

  const sexo = interaction.customId.includes('Masculina') ? 'Masculina' : 'Femenina';
  const edad = parseInt(interaction.fields.getTextInputValue('edad'));
  const contacto = interaction.fields.getTextInputValue('contacto');
  const miembro = await interaction.guild.members.fetch(interaction.user.id);

  let rolEdad = edad >= 18 ? config.rolAdultoId : config.rolMenorId;

  try {
    await miembro.roles.add(config.rolUsuarioId);
    await miembro.roles.add(rolEdad);

    const confirmEmbed = new EmbedBuilder()
      .setColor('#00C6FF')
      .setTitle('✅ ACCESO CONCEDIDO')
      .setDescription(
        `**Validación completada correctamente.**  
        Usuario: <@${interaction.user.id}>  
        Rol general: <@&${config.rolUsuarioId}>  
        Rol por edad: ${edad >= 18 ? `<@&${config.rolAdultoId}>` : `<@&${config.rolMenorId}>`}\n
        ⚙️ Estado: Activo\n🔗 Sistema: CRYPTA Secure Access`
      )
      .setImage('https://i.pinimg.com/originals/0c/d4/84/0cd48407f26c66a293a9d3c91974bfc2.gif')
      .setFooter({ text: 'CRYPTA — Unidad de Seguridad Digital' });

    await interaction.reply({ embeds: [confirmEmbed], ephemeral: true });

    // LOG INTERNO
    const canalLogs = await client.channels.fetch(config.canalLogsId);
    if (canalLogs) {
      const logEmbed = new EmbedBuilder()
        .setColor('#00B3FF')
        .setTitle('📡 Registro de Validación')
        .setThumbnail(interaction.user.displayAvatarURL())
        .addFields(
          { name: '👤 Usuario', value: `${interaction.user.tag}`, inline: true },
          { name: '⚧ Identidad', value: sexo, inline: true },
          { name: '🎂 Edad', value: `${edad}`, inline: true },
          { name: '📞 Contacto', value: contacto, inline: false },
          { name: '🪪 Roles Asignados', value: `<@&${config.rolUsuarioId}> / <@&${rolEdad}>`, inline: false }
        )
        .setImage('https://i.pinimg.com/originals/0c/d4/84/0cd48407f26c66a293a9d3c91974bfc2.gif')
        .setFooter({ text: 'CRYPTA INTERNAL LOG SYSTEM' })
        .setTimestamp();

      canalLogs.send({ embeds: [logEmbed] });
    }
  } catch (err) {
    console.error('Error al asignar roles:', err);
    const errorEmbed = new EmbedBuilder()
      .setColor('#FF3B3B')
      .setTitle('⚠️ ERROR DE ACCESO')
      .setDescription(`No se pudieron asignar los roles necesarios.\n> Motivo técnico: \`${err.message}\``)
      .setFooter({ text: 'CRYPTA Security System' });
    await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
  }
});

client.login(process.env.TOKEN);

