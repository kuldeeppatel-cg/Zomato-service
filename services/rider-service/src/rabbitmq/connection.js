const amqp = require("amqplib");

let channel;
const QUEUE = "order_events";

const connectRabbitMQ = async () => {
  const connection = await amqp.connect(process.env.RABBITMQ_URL);
  channel = await connection.createChannel();
  await channel.assertQueue(QUEUE, { durable: true });
  console.log("Rider Service connected to RabbitMQ");
};

const getChannel = () => channel;

module.exports = { connectRabbitMQ, getChannel, QUEUE };
