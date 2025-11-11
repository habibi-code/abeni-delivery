import express from "express";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Shop from "../models/Shop.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

// @route   POST /api/orders
// @desc    Create a new order
// @access  Private (Student)
router.post("/", protect, async (req, res) => {
  try {
    const { shopId, items, location, phone, notes } = req.body;

    if (
      !shopId ||
      !items ||
      !Array.isArray(items) ||
      items.length === 0 ||
      !location ||
      !phone
    ) {
      return res.status(400).json({
        message: "Please provide shopId, items array, location, and phone",
      });
    }

    // Calculate total price and validate items
    let totalPrice = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res
          .status(404)
          .json({ message: `Product ${item.productId} not found` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
        });
      }

      const itemTotal = product.price * item.quantity;
      totalPrice += itemTotal;

      orderItems.push({
        productId: product._id,
        quantity: item.quantity,
        price: product.price,
      });
    }

    // Add delivery fee (20 Br)
    totalPrice += 20;

    const order = await Order.create({
      userId: req.user._id,
      shopId,
      items: orderItems,
      totalPrice,
      location,
      phone,
      notes: notes || "",
      status: "pending",
    });

    // Update product stock
    for (const item of items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity },
      });
    }

    const populatedOrder = await Order.findById(order._id)
      .populate("userId", "name email phone")
      .populate("shopId", "name location")
      .populate("items.productId", "name price image");

    res.status(201).json(populatedOrder);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   GET /api/orders
// @desc    Get all orders (Admin only)
// @access  Private (Admin)
router.get("/", protect, authorize("admin"), async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId", "name email phone")
      .populate("shopId", "name location")
      .populate("items.productId", "name price image")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   GET /api/orders/user/:userId
// @desc    Get orders by user
// @access  Private
router.get("/user/:userId", protect, async (req, res) => {
  try {
    // Check if user is requesting their own orders or is admin
    if (
      req.params.userId !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const orders = await Order.find({ userId: req.params.userId })
      .populate("shopId", "name location")
      .populate("items.productId", "name price image")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   GET /api/orders/my-orders
// @desc    Get current user's orders
// @access  Private
router.get("/my-orders", protect, async (req, res) => {
  // @route   GET /api/orders/assigned
  // @desc    Get orders assigned to the current delivery driver
  // @access  Private (Delivery Driver)
  router.get(
    "/assigned",
    protect,
    authorize("delivery_driver"),
    async (req, res) => {
      try {
        const orders = await Order.find({ assignedDriverId: req.user._id })
          .populate("userId", "name email phone")
          .populate("shopId", "name location")
          .populate("items.productId", "name price image")
          .sort({ createdAt: -1 });
        res.json(orders);
      } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
      }
    }
  );

  // @route   PUT /api/orders/:id/assign
  // @desc    Assign order to a delivery driver
  // @access  Private (Admin)
  router.put("/:id/assign", protect, authorize("admin"), async (req, res) => {
    try {
      const { driverId } = req.body;
      const order = await Order.findById(req.params.id);
      if (!order) return res.status(404).json({ message: "Order not found" });
      order.assignedDriverId = driverId;
      await order.save();
      const populated = await Order.findById(order._id)
        .populate("userId", "name email phone")
        .populate("shopId", "name location")
        .populate("items.productId", "name price image");
      res.json(populated);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  });

  // @route   PUT /api/orders/:id/driver-status
  // @desc    Update status by assigned delivery driver
  // @access  Private (Delivery Driver)
  router.put(
    "/:id/driver-status",
    protect,
    authorize("delivery_driver"),
    async (req, res) => {
      try {
        const { status } = req.body;
        if (!["accepted", "on-the-way", "delivered"].includes(status)) {
          return res
            .status(400)
            .json({ message: "Invalid status for driver update" });
        }
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: "Order not found" });
        if (
          !order.assignedDriverId ||
          order.assignedDriverId.toString() !== req.user._id.toString()
        ) {
          return res
            .status(403)
            .json({ message: "Not authorized to update this order" });
        }
        order.status = status;
        await order.save();
        const populated = await Order.findById(order._id)
          .populate("userId", "name email phone")
          .populate("shopId", "name location")
          .populate("items.productId", "name price image");
        res.json(populated);
      } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
      }
    }
  );
  try {
    const orders = await Order.find({ userId: req.user._id })
      .populate("shopId", "name location")
      .populate("items.productId", "name price image")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   GET /api/orders/shop/:shopId
// @desc    Get orders for a specific shop
// @access  Private (Shop Owner or Admin)
router.get("/shop/:shopId", protect, async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.shopId);

    if (!shop) {
      return res.status(404).json({ message: "Shop not found" });
    }

    const isOwner = shop.ownerId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res
        .status(403)
        .json({ message: "Not authorized to view orders for this shop" });
    }

    const orders = await Order.find({ shopId: shop._id })
      .populate("userId", "name email phone")
      .populate("shopId", "name location")
      .populate("items.productId", "name price image")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Private (Admin only)
router.put("/:id/status", protect, authorize("admin"), async (req, res) => {
  try {
    const { status } = req.body;

    if (
      !status ||
      !["pending", "accepted", "on-the-way", "delivered", "cancelled"].includes(
        status
      )
    ) {
      return res.status(400).json({
        message:
          "Please provide a valid status: pending, accepted, on-the-way, delivered, or cancelled",
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.status = status;
    await order.save();

    const populatedOrder = await Order.findById(order._id)
      .populate("userId", "name email phone")
      .populate("shopId", "name location")
      .populate("items.productId", "name price image");

    res.json(populatedOrder);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order
// @access  Private
router.get("/:id", protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("userId", "name email phone")
      .populate("shopId", "name location")
      .populate("items.productId", "name price image");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Check if user is owner or admin
    if (
      order.userId._id.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to view this order" });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

export default router;
