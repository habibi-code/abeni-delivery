import express from "express";
import Shop from "../models/Shop.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

// @route   GET /api/shops
// @desc    Get all shops
// @access  Public
router.get("/", async (req, res) => {
  try {
    const shops = await Shop.find({ isActive: true })
      .populate("ownerId", "name email")
      .sort({ createdAt: -1 });
    res.json(shops);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   GET /api/shops/owner/me
// @desc    Get shop for the authenticated owner
// @access  Private (Shop Owner or Admin)
router.get(
  "/owner/me",
  protect,
  authorize("shop_owner", "admin"),
  async (req, res) => {
    try {
      const ownerId =
        req.user.role === "admin" && req.query.ownerId
          ? req.query.ownerId
          : req.user._id;

      const shop = await Shop.findOne({ ownerId }).populate(
        "ownerId",
        "name email"
      );

      if (!shop) {
        return res
          .status(404)
          .json({ message: "Shop not found for this owner" });
      }

      res.json(shop);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
);

// @route   PUT /api/shops/:id
// @desc    Update a shop
// @access  Private (Shop Owner or Admin)
router.put("/:id", protect, async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id);

    if (!shop) {
      return res.status(404).json({ message: "Shop not found" });
    }

    // Check if user is owner or admin
    if (
      shop.ownerId.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this shop" });
    }

    const { name, location, description, image, category, isActive } = req.body;

    // Debug log to see what we're receiving
    console.log("🔄 Updating shop with data:", req.body);
    console.log("📍 Location received:", location);

    // Update fields - use explicit values from request
    if (name !== undefined) shop.name = name;
    if (location !== undefined) {
      console.log("✅ Updating location to:", location);
      shop.location = location;
    }
    if (description !== undefined) shop.description = description;
    if (image !== undefined) shop.image = image;
    if (category !== undefined) shop.category = category;
    if (isActive !== undefined) shop.isActive = isActive;

    const updatedShop = await shop.save();

    // Populate and return
    const populatedShop = await Shop.findById(updatedShop._id).populate(
      "ownerId",
      "name email"
    );

    console.log("✅ Shop updated successfully:", populatedShop.location);

    res.json(populatedShop);
  } catch (error) {
    console.error("❌ Shop update error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   POST /api/shops
// @desc    Create a shop
// @access  Private (Shop Owner or Admin)
router.post("/", protect, authorize("shop", "admin"), async (req, res) => {
  try {
    const { name, location, description, image, category } = req.body;

    if (!name || !location) {
      return res
        .status(400)
        .json({ message: "Please provide name and location" });
    }

    const shop = await Shop.create({
      name,
      ownerId: req.user._id,
      location,
      description: description || "",
      image: image || "",
      category: category || "General",
    });

    const populatedShop = await Shop.findById(shop._id).populate(
      "ownerId",
      "name email"
    );
    res.status(201).json(populatedShop);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   GET /api/shops/:id
// @desc    Get a single shop by ID
// @access  Public
router.get("/:id", async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id).populate(
      "ownerId",
      "name email"
    );

    if (!shop) {
      return res.status(404).json({ message: "Shop not found" });
    }

    res.json(shop);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   PUT /api/shops/:id
// @desc    Update a shop
// @access  Private (Shop Owner or Admin)
router.put("/:id", protect, async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id);

    if (!shop) {
      return res.status(404).json({ message: "Shop not found" });
    }

    // Check if user is owner or admin
    if (
      shop.ownerId.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this shop" });
    }

    const { name, location, description, image, category, isActive } = req.body;

    shop.name = name || shop.name;
    shop.location = location || shop.location;
    shop.description =
      description !== undefined ? description : shop.description;
    shop.image = image || shop.image;
    shop.category = category || shop.category;
    shop.isActive = isActive !== undefined ? isActive : shop.isActive;

    await shop.save();
    const populatedShop = await Shop.findById(shop._id).populate(
      "ownerId",
      "name email"
    );
    res.json(populatedShop);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

export default router;
