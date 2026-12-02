const mongoose = require("mongoose");

const riderSchema = new mongoose.Schema({
  userId: { type: Number, required: true, unique: true },
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, unique: true, trim: true },
  vehicleType: { type: String, required: true, trim: true },
  vehicleNumber: { type: String, required: true, unique: true, trim: true },
  status: {
    type: String,
    enum: ["ONLINE", "OFFLINE", "OCCUPIED"],
    default: "OFFLINE"
  },
  activeOrderId: { type: Number, default: null }
}, { timestamps: true });

module.exports = mongoose.model("Rider", riderSchema);
