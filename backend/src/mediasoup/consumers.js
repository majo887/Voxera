import { getRouter }
from "./worker.js";

export async function createConsumer(
  transport,
  producer,
  rtpCapabilities
) {

  const router =
    getRouter();

  if (
    !router.canConsume({
      producerId:
        producer.id,
      rtpCapabilities,
    })
  ) {
    throw new Error(
      "No puede consumir"
    );
  }

  const consumer =
    await transport.consume({
      producerId:
        producer.id,
      rtpCapabilities,
      paused: false,
    });

  return consumer;
}