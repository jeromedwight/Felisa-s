import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogActions from "@mui/material/DialogActions";
import Box from "@mui/material/Box";
import ReactCrop, { centerCrop, makeAspectCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import "../styles/AdminMenu.css";
import FelisasLogo from "../assets/Felisa's Logo.png";

const CATEGORIES = [
  "Caffeine Classics",
  "Latte Symphony",
  "Refreshment Rhapsody",
  "Signature Sips",
  "Add-Ons",
];

const MUI_STYLE = {
  "& .MuiOutlinedInput-root": {
    color: "#f5f0e8",
    fontFamily: "Georgia, serif",
    "& fieldset": { borderColor: "#3a2010" },
    "&:hover fieldset": { borderColor: "#c8a96e" },
    "&.Mui-focused fieldset": { borderColor: "#c8a96e" },
  },
  "& .MuiOutlinedInput-input": {
    color: "#f5f0e8",
    fontFamily: "Georgia, serif",
  },
  "& .MuiOutlinedInput-input::placeholder": {
    color: "#9c8b7a",
    opacity: 1,
    fontFamily: "Georgia, serif",
  },
  "& input": {
    color: "#f5f0e8",
    fontFamily: "Georgia, serif",
  },
  "& .MuiInputLabel-root": { color: "#9c8b7a", fontFamily: "Georgia, serif" },
  "& .MuiInputLabel-root.Mui-focused": { color: "#c8a96e" },
  "& .MuiSelect-icon": { color: "#9c8b7a" },
  "& .MuiFormHelperText-root": { fontFamily: "Georgia, serif" },
};

const DELETE_DIALOG_STYLE = {
  backgroundColor: "#0d0d0d",
  color: "#f5f0e8",
  fontFamily: "Georgia, serif",
  minWidth: 420,
  border: "1px solid #3a2010",
  borderRadius: 16,
  boxShadow: "0 20px 60px rgba(0, 0, 0, 0.35)",
  "& .MuiDialogTitle-root, & .MuiDialogContent-root, & .MuiDialogActions-root":
    {
      backgroundColor: "#0d0d0d",
      color: "#f5f0e8",
    },
  "& .MuiDialogContent-root": {
    backgroundColor: "#0d0d0d",
    color: "#f5f0e8",
    paddingTop: 0,
  },
  "& .MuiDialogActions-root": {
    backgroundColor: "#0d0d0d",
    padding: "16px 24px",
  },
};

const MUI_MENU_PROPS = {
  PaperProps: {
    sx: {
      background: "#1a0a02",
      border: "1px solid #3a2010",
      color: "#f5f0e8",
      "& .MuiMenuItem-root:hover": { background: "#2c1a0e" },
    },
  },
};

// Helper: get centered crop
function centerAspectCrop(mediaWidth, mediaHeight, aspect) {
  return centerCrop(
    makeAspectCrop({ unit: "%", width: 80 }, aspect, mediaWidth, mediaHeight),
    mediaWidth,
    mediaHeight,
  );
}

// Helper: convert crop to a canvas blob
function getCroppedBlob(image, crop, fileName) {
  return new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    canvas.width = crop.width * scaleX;
    canvas.height = crop.height * scaleY;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(
      image,
      crop.x * scaleX,
      crop.y * scaleY,
      crop.width * scaleX,
      crop.height * scaleY,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        blob.name = fileName;
        resolve(blob);
      },
      "image/jpeg",
      0.95,
    );
  });
}

export default function AdminMenu() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [priceHot, setPriceHot] = useState("");
  const [priceOverIce, setPriceOverIce] = useState("");
  const [category, setCategory] = useState("");
  const [image, setImage] = useState(null);
  const isAddOnCategory = category === "Add-Ons";
  const [preview, setPreview] = useState("");
  const [existingImage, setExistingImage] = useState("");
  const [editId, setEditId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Crop states
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [rawImageSrc, setRawImageSrc] = useState("");
  const [rawFileName, setRawFileName] = useState("");
  const [crop, setCrop] = useState();
  const [completedCrop, setCompletedCrop] = useState(null);
  const [aspect, setAspect] = useState(1); // default 1:1
  const imgRef = useRef(null);

  const navigate = useNavigate();
  const token = localStorage.getItem("adminToken");

  function getAuthConfig() {
    return { headers: { Authorization: `Bearer ${token}` } };
  }

  function handleAuthError(err) {
    if (err.response?.status === 401) {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminUser");
      navigate("/login");
    }
  }

  function fetchItems() {
    axios
      .get("http://localhost:3001/menu")
      .then((res) => setItems(res.data))
      .catch((err) => console.error(err));
  }

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    fetchItems();
  }, [token, navigate]);

  function validateField(fieldName, value) {
    if (fieldName === "name") {
      if (!value.trim()) return "Item name is required.";
      if (value.trim().length < 2) return "Name must be at least 2 characters.";
      if (value.trim().length > 50)
        return "Name must not exceed 50 characters.";
    }
    if (fieldName === "description") {
      if (!value.trim()) return "Description is required.";
      if (value.trim().length < 10)
        return "Description must be at least 10 characters.";
      if (value.trim().length > 500)
        return "Description must not exceed 500 characters.";
    }
    if (fieldName === "priceHot" || fieldName === "priceOverIce") {
      const trimmedValue = String(value).trim();
      if (trimmedValue === "") return null;
      const numberValue = Number(trimmedValue);
      if (isNaN(numberValue)) return "Price must be a valid number.";
      if (numberValue < 0) return "Price cannot be negative.";
      if (numberValue > 10000) return "Price must not exceed ₱10,000.";
    }
    if (fieldName === "category") {
      if (!value) return "Category selection is required.";
    }
    return null;
  }

  function validate() {
    const fields = { name, description, category };
    const newErrors = {};
    let valid = true;
    for (const field in fields) {
      const error = validateField(field, fields[field]);
      newErrors[field] = error;
      if (error) valid = false;
    }
    if (isAddOnCategory) {
      if (!priceHot.trim()) {
        newErrors.priceHot = "Price is required for Add-Ons.";
        valid = false;
      }
    } else if (!priceHot && !priceOverIce) {
      newErrors.price = "At least one price (Hot or Over Ice) is required.";
      valid = false;
    }
    setErrors(newErrors);
    return valid;
  }

  function handleChange(e) {
    const { name: n, value } = e.target;
    if (n === "name") setName(value);
    else if (n === "description") setDescription(value);
    else if (n === "priceHot") setPriceHot(value);
    else if (n === "priceOverIce") setPriceOverIce(value);
    else if (n === "category") {
      setCategory(value);
      if (value === "Add-Ons") {
        setPriceOverIce("");
      }
    }
    setTouched((prev) => ({ ...prev, [n]: true }));
    const fieldError = validateField(n, value);
    if (fieldError) setErrors((prev) => ({ ...prev, [n]: fieldError }));
  }

  function handleBlur(e) {
    const { name: n, value } = e.target;
    setTouched((prev) => ({ ...prev, [n]: true }));
    const fieldError = validateField(n, value);
    setErrors((prev) => ({ ...prev, [n]: fieldError }));
  }

  // ── IMAGE / CROP ──────────────────────────────────────────────────────────

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setRawFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setRawImageSrc(reader.result);
      setCrop(undefined);
      setCompletedCrop(null);
      setCropDialogOpen(true);
    };
    reader.readAsDataURL(file);
    // reset input so same file can be re-selected
    e.target.value = "";
  }

  function onImageLoad(e) {
    const { width, height } = e.currentTarget;
    setCrop(centerAspectCrop(width, height, aspect));
  }

  async function handleCropConfirm() {
    if (!completedCrop || !imgRef.current) return;
    const blob = await getCroppedBlob(
      imgRef.current,
      completedCrop,
      rawFileName,
    );
    const croppedFile = new File([blob], rawFileName, { type: "image/jpeg" });
    setImage(croppedFile);
    setPreview(URL.createObjectURL(blob));
    setCropDialogOpen(false);
  }

  function handleCropCancel() {
    setCropDialogOpen(false);
    setRawImageSrc("");
  }

  // ─────────────────────────────────────────────────────────────────────────

  function handleClear() {
    setName("");
    setDescription("");
    setPriceHot("");
    setPriceOverIce("");
    setCategory("");
    setImage(null);
    setPreview("");
    setExistingImage("");
    setEditId(null);
    setErrors({});
    setTouched({});
    setDeleteError("");
  }

  async function handleAdd() {
    setTouched({
      name: true,
      description: true,
      priceHot: true,
      priceOverIce: true,
      category: true,
    });
    if (!validate()) return;
    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("priceHot", priceHot || "");
    formData.append("priceOverIce", isAddOnCategory ? "" : priceOverIce || "");
    formData.append("category", category);
    if (image) formData.append("image", image);
    try {
      await axios.post(
        "http://localhost:3001/add-menu",
        formData,
        getAuthConfig(),
      );
      alert("Menu item added!");
      fetchItems();
      handleClear();
    } catch (err) {
      handleAuthError(err);
      console.error(err);
    }
  }

  function handleEdit(item) {
    setName(item.name);
    setDescription(item.description);
    setPriceHot(String(item.priceHot || ""));
    setPriceOverIce(String(item.priceOverIce || ""));
    setCategory(item.category);
    setImage(null);
    setExistingImage(item.image || "");
    setPreview(item.image ? `http://localhost:3001/uploads/${item.image}` : "");
    setEditId(item._id);
    setErrors({});
    setTouched({});
  }

  async function handleUpdate() {
    setTouched({
      name: true,
      description: true,
      priceHot: true,
      priceOverIce: true,
      category: true,
    });
    if (!validate()) return;
    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("priceHot", priceHot || "");
    formData.append("priceOverIce", isAddOnCategory ? "" : priceOverIce || "");
    formData.append("category", category);
    formData.append("existingImage", existingImage);
    if (image) formData.append("image", image);
    try {
      await axios.put(
        `http://localhost:3001/edit-menu/${editId}`,
        formData,
        getAuthConfig(),
      );
      alert("Menu item updated!");
      fetchItems();
      handleClear();
    } catch (err) {
      handleAuthError(err);
      console.error(err);
    }
  }

  async function confirmDelete() {
    try {
      await axios.delete(
        `http://localhost:3001/delete-menu/${deleteTarget}`,
        getAuthConfig(),
      );
      alert("Menu item deleted successfully!");
      fetchItems();
    } catch (err) {
      handleAuthError(err);
      console.error(err);
      setDeleteError("Failed to delete item. Please try again.");
    }
    setDeleteTarget(null);
    setDeleteError("");
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div className="panel-heading-caption">Admin Panel</div>
        <h1 className="panel-heading-title">Menu Management</h1>
      </div>

      {/* FORM */}
      <div className="admin-panel-card">
        <h2 className="admin-panel-subtitle">
          {editId ? "Edit Menu Item" : "Add New Menu Item"}
        </h2>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: 2,
          }}
        >
          <TextField
            name="name"
            label="Item Name *"
            variant="outlined"
            fullWidth
            value={name}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.name && !!errors.name}
            helperText={touched.name && errors.name}
            sx={{ ...MUI_STYLE, gridColumn: "1 / -1" }}
            inputProps={{ maxLength: 50 }}
          />
          <TextField
            name="description"
            label="Description *"
            variant="outlined"
            fullWidth
            multiline
            rows={3}
            value={description}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.description && !!errors.description}
            helperText={touched.description && errors.description}
            sx={{ ...MUI_STYLE, gridColumn: "1 / -1" }}
            inputProps={{ maxLength: 500 }}
          />
          {isAddOnCategory ? (
            <TextField
              name="priceHot"
              label="Price (₱)"
              variant="outlined"
              fullWidth
              value={priceHot}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.priceHot && !!errors.priceHot}
              helperText={touched.priceHot && errors.priceHot}
              sx={MUI_STYLE}
              type="number"
              inputProps={{ step: "0.01", min: "0", max: "10000" }}
            />
          ) : (
            <>
              <TextField
                name="priceHot"
                label="Price HOT (₱)"
                variant="outlined"
                fullWidth
                value={priceHot}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.priceHot && !!errors.priceHot}
                helperText={touched.priceHot && errors.priceHot}
                sx={MUI_STYLE}
                type="number"
                inputProps={{ step: "0.01", min: "0", max: "10000" }}
              />
              <TextField
                name="priceOverIce"
                label="Price OVER ICE (₱)"
                variant="outlined"
                fullWidth
                value={priceOverIce}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.priceOverIce && !!errors.priceOverIce}
                helperText={touched.priceOverIce && errors.priceOverIce}
                sx={MUI_STYLE}
                type="number"
                inputProps={{ step: "0.01", min: "0", max: "10000" }}
              />
              {errors.price && (
                <div
                  className="admin-error-text"
                  style={{ gridColumn: "1 / -1" }}
                >
                  {errors.price}
                </div>
              )}
            </>
          )}
          <TextField
            name="category"
            label="Category *"
            variant="outlined"
            fullWidth
            select
            value={category}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.category && !!errors.category}
            helperText={touched.category && errors.category}
            sx={{ ...MUI_STYLE, gridColumn: "1 / -1" }}
            SelectProps={{ MenuProps: MUI_MENU_PROPS }}
          >
            {CATEGORIES.map((c) => (
              <MenuItem key={c} value={c}>
                {c}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        {/* UPLOAD + CROP */}
        <div className="admin-upload-row">
          <Button
            variant="outlined"
            component="label"
            sx={{
              color: "#c8a96e",
              borderColor: "#3a2010",
              fontFamily: "Georgia, serif",
              "&:hover": { borderColor: "#c8a96e" },
            }}
          >
            {image || existingImage ? "Change Photo" : "Upload Photo"}
            <input
              type="file"
              accept="image/jpeg, image/png, image/webp"
              hidden
              onChange={handleImageChange}
            />
          </Button>
        </div>

        {preview && (
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 16,
              marginTop: 16,
            }}
          >
            <img
              src={preview}
              alt="Preview"
              className="preview-image"
              style={{
                width: 120,
                height: 120,
                objectFit: "cover",
                borderRadius: 8,
                border: "2px solid #3a2010",
              }}
            />
            <Button
              variant="outlined"
              size="small"
              onClick={() => {
                if (rawImageSrc) {
                  setCropDialogOpen(true);
                } else if (existingImage) {
                  alert("To crop, please upload a new photo first.");
                }
              }}
              sx={{
                color: "#c8a96e",
                borderColor: "#3a2010",
                fontFamily: "Georgia, serif",
                fontSize: 12,
                "&:hover": { borderColor: "#c8a96e" },
              }}
            >
              ✂ Crop Image
            </Button>
          </div>
        )}

        <div className="admin-button-row">
          {editId ? (
            <Button
              variant="contained"
              onClick={handleUpdate}
              sx={{
                background: "#c8a96e",
                color: "#0d0d0d",
                fontFamily: "Georgia, serif",
                "&:hover": { background: "#a08050" },
              }}
            >
              Update Item
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleAdd}
              sx={{
                background: "#c8a96e",
                color: "#0d0d0d",
                fontFamily: "Georgia, serif",
                "&:hover": { background: "#a08050" },
              }}
            >
              Add Item
            </Button>
          )}
          <Button
            variant="outlined"
            onClick={handleClear}
            sx={{
              color: "#9c8b7a",
              borderColor: "#3a2010",
              fontFamily: "Georgia, serif",
              "&:hover": { borderColor: "#9c8b7a" },
            }}
          >
            Clear
          </Button>
        </div>
      </div>

      {/* TABLE */}
      <div className="admin-table-card">
        <div className="admin-table-header">
          <h2 className="admin-table-title">Menu Items</h2>
          <span className="admin-badge">{items.length} items</span>
        </div>

        <Table>
          <TableHead>
            <TableRow
              sx={{
                "& th": {
                  color: "#9c8b7a",
                  borderColor: "#3a2010",
                  fontFamily: "Georgia, serif",
                },
              }}
            >
              <TableCell>Photo</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  sx={{
                    color: "#9c8b7a",
                    textAlign: "center",
                    py: 6,
                    borderColor: "#3a2010",
                    fontFamily: "Georgia, serif",
                  }}
                >
                  No menu items yet. Add one above.
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow
                  key={item._id}
                  sx={{
                    "& td": {
                      color: "#f5f0e8",
                      borderColor: "#3a2010",
                      fontFamily: "Georgia, serif",
                    },
                    "&:hover": { background: "#0d0d0d" },
                  }}
                >
                  <TableCell>
                    {item.image ? (
                      <img
                        src={`http://localhost:3001/uploads/${item.image}`}
                        alt={item.name}
                        className="item-preview-image"
                      />
                    ) : (
                      <img
                        src={FelisasLogo}
                        alt="Felisa's logo"
                        className="item-preview-image"
                      />
                    )}
                  </TableCell>
                  <TableCell sx={{ fontWeight: "bold" }}>{item.name}</TableCell>
                  <TableCell>
                    <span className="category-pill">{item.category}</span>
                  </TableCell>
                  <TableCell
                    sx={{
                      maxWidth: 200,
                      fontSize: "13px !important",
                      color: "#9c8b7a !important",
                    }}
                  >
                    {item.description}
                  </TableCell>
                  <TableCell
                    sx={{ color: "#c8a96e !important", fontWeight: "bold" }}
                  >
                    <div className="price-lines">
                      {item.category === "Add-Ons" ? (
                        item.priceHot !== null &&
                        item.priceHot !== "" && (
                          <div>
                            PRICE:{" "}
                            {Number(item.priceHot) === 0
                              ? "XX"
                              : `₱${Number(item.priceHot).toFixed(2)}`}
                          </div>
                        )
                      ) : (
                        <>
                          {item.priceHot !== null && item.priceHot !== "" && (
                            <div>
                              HOT:{" "}
                              {Number(item.priceHot) === 0
                                ? "XX"
                                : `₱${Number(item.priceHot).toFixed(2)}`}
                            </div>
                          )}
                          {item.priceOverIce !== null &&
                            item.priceOverIce !== "" && (
                              <div>
                                OVER ICE:{" "}
                                {Number(item.priceOverIce) === 0
                                  ? "XX"
                                  : `₱${Number(item.priceOverIce).toFixed(2)}`}
                              </div>
                            )}
                        </>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="admin-action-row">
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => handleEdit(item)}
                        sx={{
                          color: "#c8a96e",
                          borderColor: "#3a2010",
                          fontFamily: "Georgia, serif",
                          fontSize: 12,
                          "&:hover": { borderColor: "#c8a96e" },
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outlined"
                        size="small"
                        color="error"
                        onClick={() => setDeleteTarget(item._id)}
                        sx={{ fontFamily: "Georgia, serif", fontSize: 12 }}
                      >
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* ── CROP DIALOG ── */}
      <Dialog
        open={cropDialogOpen}
        onClose={handleCropCancel}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: "#0d0d0d",
            border: "1px solid #3a2010",
            borderRadius: 3,
            color: "#f5f0e8",
            fontFamily: "Georgia, serif",
          },
        }}
      >
        <DialogTitle
          sx={{
            color: "#c8a96e",
            fontFamily: "Georgia, serif",
            borderBottom: "1px solid #3a2010",
          }}
        >
          ✂ Crop Image
        </DialogTitle>

        <DialogContent sx={{ background: "#0d0d0d", pt: 2 }}>
          {/* Aspect ratio selector */}
          <div
            style={{
              display: "flex",
              gap: 10,
              marginBottom: 16,
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                color: "#9c8b7a",
                fontSize: 13,
                alignSelf: "center",
                fontFamily: "Georgia, serif",
              }}
            >
              Aspect ratio:
            </span>
            {[
              { label: "1:1 (Square)", value: 1 },
              { label: "4:3", value: 4 / 3 },
              { label: "16:9 (Wide)", value: 16 / 9 },
              { label: "Free", value: undefined },
            ].map(({ label, value }) => (
              <button
                key={label}
                onClick={() => {
                  setAspect(value);
                  if (imgRef.current && value) {
                    const { width, height } = imgRef.current;
                    setCrop(centerAspectCrop(width, height, value));
                  }
                }}
                style={{
                  background: aspect === value ? "#c8a96e" : "transparent",
                  color: aspect === value ? "#0d0d0d" : "#9c8b7a",
                  border: "1px solid #3a2010",
                  borderRadius: 4,
                  padding: "5px 14px",
                  cursor: "pointer",
                  fontSize: 12,
                  fontFamily: "Georgia, serif",
                  transition: "all 0.2s",
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Crop area */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              background: "#1a0a02",
              borderRadius: 8,
              padding: 12,
              border: "1px solid #3a2010",
              maxHeight: 460,
              overflow: "auto",
            }}
          >
            <ReactCrop
              crop={crop}
              onChange={(_, percentCrop) => setCrop(percentCrop)}
              onComplete={(c) => setCompletedCrop(c)}
              aspect={aspect}
              minWidth={50}
              minHeight={50}
            >
              <img
                ref={imgRef}
                src={rawImageSrc}
                onLoad={onImageLoad}
                alt="Crop source"
                style={{ maxWidth: "100%", maxHeight: 420, display: "block" }}
              />
            </ReactCrop>
          </div>

          <p
            style={{
              color: "#9c8b7a",
              fontSize: 12,
              marginTop: 10,
              fontFamily: "Georgia, serif",
            }}
          >
            Drag to select the area you want to keep. You can also resize the
            selection handles.
          </p>
        </DialogContent>

        <DialogActions
          sx={{
            background: "#0d0d0d",
            borderTop: "1px solid #3a2010",
            padding: "16px 24px",
            gap: 1,
          }}
        >
          <Button
            onClick={handleCropCancel}
            sx={{
              color: "#9c8b7a",
              fontFamily: "Georgia, serif",
              textTransform: "none",
              "&:hover": { background: "#1a0a02" },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleCropConfirm}
            disabled={!completedCrop?.width || !completedCrop?.height}
            variant="contained"
            sx={{
              background: "#c8a96e",
              color: "#0d0d0d",
              fontFamily: "Georgia, serif",
              textTransform: "none",
              "&:hover": { background: "#a08050" },
              "&.Mui-disabled": { background: "#3a2010", color: "#9c8b7a" },
            }}
          >
            Apply Crop
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── DELETE DIALOG ── */}
      <Dialog
        open={deleteTarget !== null}
        onClose={() => {
          setDeleteTarget(null);
          setDeleteError("");
        }}
        sx={{
          "& .MuiPaper-root": { backgroundColor: "#0d0d0d", color: "#f5f0e8" },
        }}
        PaperProps={{ sx: DELETE_DIALOG_STYLE }}
      >
        <DialogTitle
          sx={{
            color: "#c8a96e",
            fontFamily: "Georgia, serif",
            borderBottom: "1px solid #3a2010",
            pb: 1,
            mb: 1,
            backgroundColor: "#0d0d0d",
          }}
        >
          ⚠ Delete Menu Item
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: "#0d0d0d" }}>
          <DialogContentText
            sx={{ color: "#f5f0e8", fontFamily: "Georgia, serif", mb: 2 }}
          >
            Are you sure you want to delete{" "}
            <strong className="highlight-text">
              "{items.find((item) => item._id === deleteTarget)?.name}"
            </strong>
            ? This action{" "}
            <strong className="highlight-text highlight-text--inverse">
              cannot be undone
            </strong>
            .
          </DialogContentText>
          {deleteError && (
            <DialogContentText
              sx={{
                color: "#ff6b6b",
                fontFamily: "Georgia, serif",
                mb: 2,
                fontSize: 13,
              }}
            >
              {deleteError}
            </DialogContentText>
          )}
        </DialogContent>
        <DialogActions sx={{ padding: "16px 24px", gap: 1 }}>
          <Button
            onClick={() => {
              setDeleteTarget(null);
              setDeleteError("");
            }}
            sx={{
              color: "#9c8b7a",
              fontFamily: "Georgia, serif",
              textTransform: "none",
              "&:hover": { background: "#1a0a02" },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmDelete}
            variant="contained"
            sx={{
              fontFamily: "Georgia, serif",
              background: "#5c3317",
              color: "#f5f0e8",
              textTransform: "none",
              "&:hover": { background: "#8b5a2d" },
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
