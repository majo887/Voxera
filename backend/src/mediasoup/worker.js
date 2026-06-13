import mediasoup from "mediasoup";
import os from "os";

let worker;
let router;

// Detectar IP local automáticamente
function getLocalIp() {
  const interfaces = os.networkInterfaces();

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (
        iface.family === "IPv4" &&
        !iface.internal
      ) {
        return iface.address;
      }
    }
  }

  return "127.0.0.1";
}

export async function createWorker() {
  worker = await mediasoup.createWorker({
    rtcMinPort: 10000,
    rtcMaxPort: 10100,
  });

  console.log(
    "✅ Mediasoup Worker creado con éxito"
  );

  worker.on("died", () => {
    console.error(
      "❌ El proceso del Mediasoup Worker murió"
    );

    process.exit(1);
  });

  router = await worker.createRouter({
    mediaCodecs: [
      {
        kind: "audio",
        mimeType: "audio/opus",
        clockRate: 48000,
        channels: 2,
      },
    ],
  });

  console.log(
    "✅ Router de Mediasoup inicializado"
  );

  return {
    worker,
    router,
  };
}

export function getRouter() {
  if (!router) {
    throw new Error(
      "Router no inicializado"
    );
  }

  return router;
}