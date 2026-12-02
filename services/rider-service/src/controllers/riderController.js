const Rider = require("../models/Rider");
const OrderAssignment = require("../models/OrderAssignment");

const registerRider = async (req, res) => {
  try {
    const { name, phone, vehicleType, vehicleNumber } = req.body;

    if (!name || !phone || !vehicleType || !vehicleNumber) {
      return res.status(400).json({
        message: "name, phone, vehicleType and vehicleNumber are required"
      });
    }

    const rider = await Rider.findOneAndUpdate(
      { userId: req.user.id },
      {
        userId: req.user.id,
        name,
        phone,
        vehicleType,
        vehicleNumber,
        status: "OFFLINE",
        activeOrderId: null
      },
      { upsert: true, new: true, runValidators: true }
    );

    res.status(201).json({ message: "Rider registered successfully", rider });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Rider phone or vehicle number already exists" });
    }
    res.status(500).json({ message: "Server error" });
  }
};

const getMyProfile = async (req, res) => {
  const rider = await Rider.findOne({ userId: req.user.id });
  if (!rider) return res.status(404).json({ message: "Rider profile not found" });
  res.json({ rider });
};

const updateAvailability = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["ONLINE", "OFFLINE"].includes(status)) {
      return res.status(400).json({ message: "Status must be ONLINE or OFFLINE" });
    }

    const rider = await Rider.findOne({ userId: req.user.id });
    if (!rider) return res.status(404).json({ message: "Rider profile not found" });

    if (rider.status === "OCCUPIED") {
      return res.status(409).json({
        message: "Cannot change availability while an order is active",
        status: "OCCUPIED"
      });
    }

    rider.status = status;
    await rider.save();

    res.json({ message: `Rider is now ${status}`, rider });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const getWaitingOrders = async (req, res) => {
  const rider = await Rider.findOne({ userId: req.user.id });
  if (!rider) return res.status(404).json({ message: "Rider profile not found" });
  if (rider.status !== "ONLINE") {
    return res.status(409).json({ message: "Rider must be ONLINE to view available orders" });
  }

  const orders = await OrderAssignment.find({ status: "WAITING" }).sort({ createdAt: 1 });
  res.json({ orders });
};

const acceptOrder = async (req, res) => {
  try {
    const rider = await Rider.findOne({ userId: req.user.id });
    if (!rider) return res.status(404).json({ message: "Rider profile not found" });

    if (rider.status === "OCCUPIED") {
      return res.status(409).json({ message: "Rider is already occupied" });
    }

    if (rider.status !== "ONLINE") {
      return res.status(409).json({ message: "Rider must be ONLINE to accept an order" });
    }

    const orderId = Number(req.params.orderId);

    const riderResult = await Rider.findOneAndUpdate(
      { _id: rider._id, status: "ONLINE", activeOrderId: null },
      { status: "OCCUPIED", activeOrderId: orderId },
      { new: true }
    );

    if (!riderResult) {
      return res.status(409).json({ message: "Rider is no longer available" });
    }

    const assignment = await OrderAssignment.findOneAndUpdate(
      { orderId, status: "WAITING" },
      { status: "ASSIGNED", riderId: rider._id },
      { new: true }
    );

    if (!assignment) {
      await Rider.updateOne(
        { _id: rider._id },
        { status: "ONLINE", activeOrderId: null }
      );
      return res.status(409).json({ message: "Order is no longer available" });
    }

    res.json({ message: "Order accepted", rider: riderResult, assignment });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const completeOrder = async (req, res) => {
  try {
    const rider = await Rider.findOne({ userId: req.user.id });
    if (!rider) return res.status(404).json({ message: "Rider profile not found" });

    const orderId = Number(req.params.orderId);
    if (rider.status !== "OCCUPIED" || rider.activeOrderId !== orderId) {
      return res.status(409).json({ message: "This order is not assigned to the rider" });
    }

    const assignment = await OrderAssignment.findOneAndUpdate(
      { orderId, riderId: rider._id, status: "ASSIGNED" },
      { status: "DELIVERED" },
      { new: true }
    );

    if (!assignment) {
      return res.status(404).json({ message: "Active order assignment not found" });
    }

    rider.status = "ONLINE";
    rider.activeOrderId = null;
    await rider.save();

    res.json({ message: "Order delivered successfully", assignment, rider });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  registerRider,
  getMyProfile,
  updateAvailability,
  getWaitingOrders,
  acceptOrder,
  completeOrder
};
