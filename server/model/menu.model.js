const mongoose = require("mongoose");

const MenuSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    priceHot: { type: Number, default: null },
    priceOverIce: { type: Number, default: null },
    category: { type: String, required: true },
    image: { type: String, default: null },
  },
  { collection: "menu-items" },
);

module.exports = mongoose.model("Menu", MenuSchema);
