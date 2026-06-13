import * as mediasoupClient from "mediasoup-client";

export let device;

export async function createDevice(
  routerRtpCapabilities
) {

  device =
    new mediasoupClient.Device();

  await device.load({
    routerRtpCapabilities
  });

  return device;

}
