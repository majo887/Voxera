import { getRouter } from "./worker.js";
import os from "os";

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

export async function createWebRtcTransport() {
  const router = getRouter();

  const localIp =
    getLocalIp();

  console.log(
    `📡 Mediasoup usando IP: ${localIp}`
  );

  const transport =
    await router.createWebRtcTransport({
      listenIps: [
        {
          ip: "0.0.0.0",
          announcedIp:
            localIp,
        },
      ],
      enableUdp: true,
      enableTcp: true,
      preferUdp: true,
    });

  return transport;
}