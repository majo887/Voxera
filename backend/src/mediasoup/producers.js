export async function createProducer(
  transport,
  kind,
  rtpParameters
) {
  const producer =
    await transport.produce({
      kind,
      rtpParameters,
    });

  console.log(
    "🎙 Producer creado:",
    producer.id
  );

  return producer;
}