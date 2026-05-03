import app from "./server/app";
import pino from 'pino';

const logger = pino({
  level: 'info',
  // Em produção queremos JSON puro (para o Grafana ler)
  // Em dev queremos bonitinho
  transport: process.env.NODE_ENV === 'production'
    ? undefined
    : { target: 'pino-pretty' }
});
const SERVER_CONFIG = {
  port: parseInt(Bun.env.PORT || "3001"),
  hostname: "0.0.0.0",
};


const server = app.listen({
  port: SERVER_CONFIG.port,
  hostname: SERVER_CONFIG.hostname,
  idleTimeout: 65,

})
  .onRequest(({ request }) => {
    logger.info({
      msg: 'Novo Pedido',
      method: request.method,
      url: request.url
    });
  })
  .onError(({ error }) => {
    logger.error({
      msg: 'Erro na API',
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });
  })
console.log(
  `🦊 Elysia is running at ${server.server?.hostname}:${server.server?.port}`
);
// --- GRACEFUL SHUTDOWN ---
const shutdown = async () => {
  console.log("🛑 Recebido sinal de desligamento. Fechando servidor...");
  server.stop();
  console.log("✅ Servidor fechado com sucesso.");
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);