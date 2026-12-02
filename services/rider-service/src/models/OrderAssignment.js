const mongoose = require("mongoose");

const orderAssignmentSchema = new mongoose.Schema({
  orderId: { type: Number, required: true, unique: true },
  userId: Number,
  restaurantId: String,
  deliveryAddress: String,
  totalAmount: Number,
  status: {
    type: String,
    enum: ["WAITING", "ASSIGNED", "DELIVERED", "CANCELLED"],
    default: "WAITING"
  },
  riderId: { type: mongoose.Schema.Types.ObjectId, default: null }
}, { timestamps: true });

module.exports = mongoose.model("OrderAssignment", orderAssignmentSchema);
