import * as mediasoupClient
from "mediasoup-client";

let device;

export async function createDevice(
  routerRtpCapabilities
) {

  device =
    new mediasoupClient.Device();

  await device.load({
    routerRtpCapabilities
  });

  console.log(
    "✅ Device cargado"
  );

  return device;
}

export function getDevice() {
  return device;
}