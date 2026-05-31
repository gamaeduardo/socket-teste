const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// 🌐 Configuração do Socket.io liberando CORS para o Netlify e dispositivos móveis
const io = new Server(server, {
  cors: {
    origin: "*", // Permite conexões de qualquer endereço (essencial para o deploy distribuído)
    methods: ["GET", "POST"]
  }
});

// Rota de checagem simples (Health Check) para ver se o servidor está online pelo navegador
app.get('/', (req, res) => {
  res.send('🚀 Servidor WebSocket do PoinTr está operando com sucesso!');
});

// 🔌 Gerenciamento do canal de WebSockets
io.on('connection', (socket) => {
  console.log(`🔌 Novo dispositivo conectado. ID: ${socket.id}`);

  // 📥 1. Escuta o evento enviado pelo aplicativo React Native
  socket.on('acao_mobile', (dados) => {
    console.log('📱 Sinal recebido do controle remoto:', dados);

    // 📤 2. Retransmite IMEDIATAMENTE para a Web (Netlify) atualizar o ToastContext
    io.emit('notificar_painel_web', {
      mensagem: dados.mensagem,
      tipo: dados.tipo || 'info'
    });
  });

  socket.on('disconnect', () => {
    console.log(`❌ Dispositivo desconectado. ID: ${socket.id}`);
  });
});

// O Render injeta dinamicamente a variável process.env.PORT. Se rodar local, usa a 3000.
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🎯 PoinTr WS rodando na porta ${PORT}`);
});