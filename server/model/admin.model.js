const mongoose = require("mongoose");

const AdminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    image: { type: String, default: null },
    role: {
      type: String,
      enum: ["admin"],
      default: "admin",
    },
  },
  { collection: "felisas-admins" },
);

module.exports = mongoose.model("Admin", AdminSchema);
