const express = require("express");
const cors = require("cors");
const multer = require("multer");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const Menu = require("./model/menu.model");
const Admin = require("./model/admin.model");

const app = express();
const JWT_SECRET = process.env.JWT_SECRET || "felisas_jwt_secret";
app.use(cors());
app.use(express.json());

const JSON_DIR = __dirname;
const MENU_JSON = path.join(JSON_DIR, "menu.json");
const ADMINS_JSON = path.join(JSON_DIR, "admins.json");

async function readJson(filePath) {
  try {
    const raw = await fs.promises.readFile(filePath, "utf-8");
    return JSON.parse(raw || "[]");
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

async function writeJson(filePath, data) {
  await fs.promises.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

async function syncMenuJson() {
  const items = await Menu.find().lean();
  const jsonItems = items.map((item) => ({
    _id: item._id,
    name: item.name,
    description: item.description,
    priceHot: item.priceHot,
    priceOverIce: item.priceOverIce,
    category: item.category,
    image: item.image || null,
  }));
  await writeJson(MENU_JSON, jsonItems);
}

async function syncAdminsJson() {
  const admins = await Admin.find().select("-password").lean();
  await writeJson(ADMINS_JSON, admins);
}

async function seedMenuFromJson() {
  const jsonItems = await readJson(MENU_JSON);
  if (!jsonItems.length) return;

  for (const item of jsonItems) {
    if (!item._id) continue;
    await Menu.findOneAndUpdate(
      { _id: item._id },
      {
        name: item.name,
        description: item.description,
        priceHot: item.priceHot != null ? Number(item.priceHot) : null,
        priceOverIce:
          item.category === "Add-Ons"
            ? null
            : item.priceOverIce != null
              ? Number(item.priceOverIce)
              : null,
        category: item.category,
        image: item.image || null,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  }
}

async function migrateLegacyAdmins() {
  const legacyCollection = mongoose.connection.collection("felisas-admins");
  const legacyAdmins = await legacyCollection
    .find()
    .toArray()
    .catch(() => []);
  for (const legacy of legacyAdmins) {
    if (!legacy.email) continue;
    const existingAdmin = await Admin.findOne({ email: legacy.email });
    if (!existingAdmin) {
      const newAdmin = new Admin({
        name: legacy.name || legacy.email,
        email: legacy.email,
        password: legacy.password || "",
        image: legacy.image || null,
        role: "admin",
      });
      await newAdmin.save();
    }
  }
}

async function createDefaultAdmin() {
  const adminEmail = "admin@felisas.com";
  const adminPassword = "admin123";
  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const adminUser = new Admin({
      name: "Admin",
      email: adminEmail,
      password: hashedPassword,
      role: "admin",
    });
    await adminUser.save();
    console.log("Default admin created in felisas-admins.");
  }
}

mongoose
  .connect("mongodb://127.0.0.1:27017/felisas-db")
  .then(async () => {
    console.log("Connected to MongoDB - felisas-db");
    try {
      await migrateLegacyAdmins();
      await createDefaultAdmin();
      await seedMenuFromJson();
      await syncMenuJson();
      console.log("JSON sync completed.");
    } catch (syncErr) {
      console.error("JSON sync error:", syncErr);
    }
  })
  .catch((err) => console.error("Connection error:", err));

app.use("/uploads", express.static("uploads"));

function generateToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role || "admin" },
    JWT_SECRET,
    {
      expiresIn: "4h",
    },
  );
}

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  const token =
    authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

function authorizeAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Forbidden: admin only" });
  }
  next();
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
      cb(null, Date.now() + "-" + file.originalname);
    },
  }),
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, PNG, and WEBP are allowed."), false);
    }
  },
});

// ── AUTH ──────────────────────────────────────────
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await Admin.findOne({ email });
    if (!user)
      return res.status(401).json({ message: "Invalid email or password." });

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      if (user.password === password) {
        user.password = await bcrypt.hash(password, 10);
        await user.save();
      } else {
        return res.status(401).json({ message: "Invalid email or password." });
      }
    }

    const token = generateToken(user);
    res.json({
      message: "Login successful",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        image: user.image,
        role: user.role || "admin",
      },
      token,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// ── MENU ──────────────────────────────────────────
app.get("/menu", async (req, res) => {
  try {
    const items = await Menu.find();
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Error fetching menu items" });
  }
});

app.post(
  "/add-menu",
  authenticate,
  authorizeAdmin,
  upload.single("image"),
  async (req, res) => {
    const image = req.file ? req.file.filename : null;
    try {
      const isAddOn = req.body.category === "Add-Ons";
      const newItem = new Menu({
        name: req.body.name,
        description: req.body.description,
        priceHot: req.body.priceHot ? Number(req.body.priceHot) : null,
        priceOverIce: isAddOn
          ? null
          : req.body.priceOverIce
            ? Number(req.body.priceOverIce)
            : null,
        category: req.body.category,
        image: image,
      });
      await newItem.save();
      await syncMenuJson();
      res.status(201).json({ message: "Menu item added!" });
    } catch (error) {
      res.status(500).json({ message: "Error adding menu item" });
    }
  },
);

app.put(
  "/edit-menu/:id",
  authenticate,
  authorizeAdmin,
  upload.single("image"),
  async (req, res) => {
    const { id } = req.params;
    const image = req.file ? req.file.filename : req.body.existingImage;
    try {
      const isAddOn = req.body.category === "Add-Ons";
      const updated = await Menu.findByIdAndUpdate(
        id,
        {
          name: req.body.name,
          description: req.body.description,
          priceHot: req.body.priceHot ? Number(req.body.priceHot) : null,
          priceOverIce: isAddOn
            ? null
            : req.body.priceOverIce
              ? Number(req.body.priceOverIce)
              : null,
          category: req.body.category,
          image: image,
        },
        { new: true },
      );
      if (!updated) return res.status(404).json({ message: "Item not found" });
      await syncMenuJson();
      res.json({ message: "Menu item updated!", item: updated });
    } catch (error) {
      res.status(500).json({ message: "Error updating menu item" });
    }
  },
);

app.delete(
  "/delete-menu/:id",
  authenticate,
  authorizeAdmin,
  async (req, res) => {
    const { id } = req.params;
    try {
      const deleted = await Menu.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ message: "Item not found" });
      await syncMenuJson();
      res.json({ message: "Menu item deleted!" });
    } catch (error) {
      res.status(500).json({ message: "Error deleting menu item" });
    }
  },
);

// ── ADMINS ────────────────────────────────────────
app.get("/admins", authenticate, authorizeAdmin, async (req, res) => {
  try {
    const admins = await Admin.find().select("-password").lean();
    res.json(admins);
  } catch (error) {
    res.status(500).json({ message: "Error fetching admins" });
  }
});

app.post(
  "/add-admin",
  authenticate,
  authorizeAdmin,
  upload.single("image"),
  async (req, res) => {
    const image = req.file ? req.file.filename : null;
    try {
      const existingEmail = await Admin.findOne({ email: req.body.email });
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists!" });
      }
      const existingName = await Admin.findOne({
        name: { $regex: `^${req.body.name.trim()}$`, $options: "i" },
      });
      if (existingName) {
        return res
          .status(400)
          .json({ message: "An admin with this full name already exists!" });
      }

      const hashedPassword = await bcrypt.hash(req.body.password, 10);
      const newAdmin = new Admin({
        name: req.body.name,
        email: req.body.email,
        password: hashedPassword,
        image: image,
        role: "admin",
      });
      await newAdmin.save();
      await syncAdminsJson();
      res.status(201).json({ message: "Admin added!" });
    } catch (error) {
      if (error.code === 11000)
        return res.status(400).json({ message: "Email already exists!" });
      res.status(500).json({ message: "Error adding admin" });
    }
  },
);

app.put(
  "/edit-admin/:id",
  authenticate,
  authorizeAdmin,
  upload.single("image"),
  async (req, res) => {
    const { id } = req.params;
    const image = req.file ? req.file.filename : req.body.existingImage;
    try {
      const admin = await Admin.findById(id);
      if (!admin) return res.status(404).json({ message: "Admin not found" });

      const duplicateEmail = await Admin.findOne({
        email: req.body.email,
        _id: { $ne: id },
      });
      if (duplicateEmail) {
        return res.status(400).json({ message: "Email already exists!" });
      }

      const duplicateName = await Admin.findOne({
        name: { $regex: `^${req.body.name.trim()}$`, $options: "i" },
        _id: { $ne: id },
      });
      if (duplicateName) {
        return res
          .status(400)
          .json({ message: "An admin with this full name already exists!" });
      }

      const updateData = {
        name: req.body.name,
        email: req.body.email,
        image: image,
      };
      if (req.body.password) {
        updateData.password = await bcrypt.hash(req.body.password, 10);
      }

      const updated = await Admin.findByIdAndUpdate(id, updateData, {
        new: true,
      });
      await syncAdminsJson();
      res.json({ message: "Admin updated!", admin: updated });
    } catch (error) {
      if (error.code === 11000)
        return res.status(400).json({ message: "Email already exists!" });
      res.status(500).json({ message: "Error updating admin" });
    }
  },
);

app.delete(
  "/delete-admin/:id",
  authenticate,
  authorizeAdmin,
  async (req, res) => {
    const { id } = req.params;
    try {
      const admin = await Admin.findById(id);
      if (!admin) return res.status(404).json({ message: "Admin not found" });
      await Admin.findByIdAndDelete(id);
      await syncAdminsJson();
      res.json({ message: "Admin deleted!" });
    } catch (error) {
      res.status(500).json({ message: "Error deleting admin" });
    }
  },
);

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Felisa's server running on port ${PORT}`);
});
