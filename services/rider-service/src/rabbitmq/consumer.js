const OrderAssignment = require("../models/OrderAssignment");
const Rider = require("../models/Rider");
const { getChannel, QUEUE } = require("./connection");

const startConsumer = () => {
  const channel = getChannel();
  if (!channel) throw new Error("RabbitMQ channel is not ready");

  channel.consume(QUEUE, async (message) => {
    if (!message) return;

    try {
      const event = JSON.parse(message.content.toString());

      if (event.type === "order.created") {
        await OrderAssignment.findOneAndUpdate(
          { orderId: event.orderId },
          {
            orderId: event.orderId,
            userId: event.userId,
            restaurantId: event.restaurantId,
            deliveryAddress: event.deliveryAddress,
            totalAmount: event.totalAmount,
            status: "WAITING"
          },
          { upsert: true, new: true }
        );
      }

      if (event.type === "order.cancelled") {
        const assignment = await OrderAssignment.findOne({
          orderId: event.orderId,
          status: { $in: ["WAITING", "ASSIGNED"] }
        });

        if (assignment) {
          if (assignment.riderId) {
            await Rider.updateOne(
              { _id: assignment.riderId, activeOrderId: event.orderId },
              { status: "ONLINE", activeOrderId: null }
            );
          }
          assignment.status = "CANCELLED";
          assignment.riderId = null;
          await assignment.save();
        }
      }

      channel.ack(message);
    } catch (error) {
      console.error("Rider event processing failed:", error.message);
      channel.nack(message, false, false);
    }
  });

  console.log("Rider Service listening for order events");
};

module.exports = startConsumer;
