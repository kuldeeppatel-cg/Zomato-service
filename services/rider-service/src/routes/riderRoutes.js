const express = require("express");
const auth = require("../middleware/auth");
const {
  registerRider,
  getMyProfile,
  updateAvailability,
  getWaitingOrders,
  acceptOrder,
  completeOrder
} = require("../controllers/riderController");

const router = express.Router();

router.use(auth);

router.post("/register", registerRider);
router.get("/me", getMyProfile);
router.patch("/status", updateAvailability);
router.get("/orders/available", getWaitingOrders);
router.post("/orders/:orderId/accept", acceptOrder);
router.patch("/orders/:orderId/complete", completeOrder);

module.exports = router;
