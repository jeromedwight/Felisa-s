import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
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
import "../styles/AdminAdmins.css";
import UserDefaultIcon from "../assets/user-3296.svg";

const NAME_REGEX = /^[a-zA-Z\s-]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MUI_STYLE = {
  "& .MuiOutlinedInput-root": {
    color: "#f5f0e8",
    fontFamily: "Georgia, serif",
    backgroundColor: "rgba(245, 240, 232, 0.05)",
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

export default function AdminAdmins() {
  const [admins, setAdmins] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [existingImage, setExistingImage] = useState("");
  const [editId, setEditId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const navigate = useNavigate();
  const token = localStorage.getItem("adminToken");

  const getAuthConfig = useCallback(() => {
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }, [token]);

  const handleAuthError = useCallback(
    (err) => {
      if (err.response?.status === 401) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        navigate("/login");
      }
    },
    [navigate],
  );

  const fetchAdmins = useCallback(() => {
    axios
      .get("http://localhost:3001/admins", getAuthConfig())
      .then((res) => setAdmins(res.data))
      .catch((err) => {
        handleAuthError(err);
        console.error(err);
      });
  }, [getAuthConfig, handleAuthError]);

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    fetchAdmins();
  }, [fetchAdmins, navigate, token]);

  function validateField(fieldName, value) {
    if (fieldName === "name") {
      const trimmed = value.trim();
      if (!trimmed) return "Full name is required.";
      if (!NAME_REGEX.test(trimmed))
        return "Only letters, spaces, and hyphens are allowed.";
      if (trimmed.length < 2) return "Name must be at least 2 characters.";
      if (trimmed.length > 50) return "Name must not exceed 50 characters.";
      const duplicateName = admins.some(
        (a) =>
          a.name.toLowerCase() === trimmed.toLowerCase() && a._id !== editId,
      );
      if (duplicateName) return "An admin with this full name already exists.";
    }
    if (fieldName === "email") {
      if (!value.trim()) return "Email is required.";
      if (!EMAIL_REGEX.test(value)) return "Invalid email format.";
      const duplicate = admins.some(
        (a) => a.email === value.trim() && a._id !== editId,
      );
      if (duplicate) return "This email already exists.";
    }
    if (fieldName === "password") {
      if (!editId && !value.trim())
        return "Password is required for new admins.";
      if (value.trim() && value.length < 6)
        return "Password must be at least 6 characters.";
      if (value.trim() && value.length > 50)
        return "Password must not exceed 50 characters.";
    }
    return "";
  }

  function validate() {
    const fields = { name, email, password };
    const newErrors = {};
    let valid = true;
    for (const field in fields) {
      const error = validateField(field, fields[field]);
      newErrors[field] = error;
      if (error) valid = false;
    }
    setErrors(newErrors);
    return valid;
  }

  function handleChange(e) {
    const { name: n, value } = e.target;
    if (n === "name") setName(value);
    else if (n === "email") setEmail(value);
    else if (n === "password") setPassword(value);
    setTouched((prev) => ({ ...prev, [n]: true }));
    setErrors((prev) => ({ ...prev, [n]: validateField(n, value) }));
  }

  function handleBlur(e) {
    const { name: n, value } = e.target;
    setTouched((prev) => ({ ...prev, [n]: true }));
    setErrors((prev) => ({ ...prev, [n]: validateField(n, value) }));
  }

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  }

  function handleClear() {
    setName("");
    setEmail("");
    setPassword("");
    setImage(null);
    setPreview("");
    setExistingImage("");
    setEditId(null);
    setErrors({});
    setTouched({});
    setDeleteError("");
  }

  async function handleAdd() {
    setTouched({ name: true, email: true, password: true });
    if (!validate()) return;
    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    formData.append("password", password);
    if (image) formData.append("image", image);
    try {
      await axios.post(
        "http://localhost:3001/add-admin",
        formData,
        getAuthConfig(),
      );
      alert("Admin added!");
      fetchAdmins();
      handleClear();
    } catch (err) {
      handleAuthError(err);
      alert(err.response?.data?.message || "Error adding admin.");
    }
  }

  function handleEdit(admin) {
    setName(admin.name);
    setEmail(admin.email);
    setPassword("");
    setImage(null);
    setExistingImage(admin.image || "");
    setPreview(
      admin.image ? `http://localhost:3001/uploads/${admin.image}` : "",
    );
    setEditId(admin._id);
    setErrors({});
    setTouched({});
  }

  async function handleUpdate() {
    setTouched({ name: true, email: true, password: true });
    if (!validate()) return;
    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    if (password.trim()) {
      formData.append("password", password);
    }
    formData.append("existingImage", existingImage);
    if (image) formData.append("image", image);
    try {
      await axios.put(
        `http://localhost:3001/edit-admin/${editId}`,
        formData,
        getAuthConfig(),
      );
      alert("Admin updated!");
      fetchAdmins();
      handleClear();
    } catch (err) {
      handleAuthError(err);
      alert(err.response?.data?.message || "Error updating admin.");
    }
  }

  async function confirmDelete() {
    try {
      await axios.delete(
        `http://localhost:3001/delete-admin/${deleteTarget}`,
        getAuthConfig(),
      );
      alert("Admin deleted successfully!");
      fetchAdmins();
    } catch (err) {
      handleAuthError(err);
      console.error(err);
      setDeleteError("Failed to delete admin. Please try again.");
    }
    setDeleteTarget(null);
    setDeleteError("");
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div className="panel-heading-caption">Admin Panel</div>
        <h1 className="panel-heading-title">Admin Management</h1>
      </div>

      {/* FORM */}
      <div className="admin-panel-card">
        <h2 className="admin-panel-subtitle">
          {editId ? "Edit Admin" : "Add New Admin"}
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
            label="Full Name *"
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
            name="email"
            label="Email *"
            variant="outlined"
            fullWidth
            type="email"
            value={email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.email && !!errors.email}
            helperText={touched.email && errors.email}
            sx={MUI_STYLE}
          />
          <TextField
            name="password"
            label={
              editId ? "Password (leave blank to keep current)" : "Password *"
            }
            type="password"
            variant="outlined"
            fullWidth
            value={password}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.password && !!errors.password}
            helperText={touched.password && errors.password}
            sx={MUI_STYLE}
            inputProps={{ maxLength: 50 }}
          />
        </Box>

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
          {preview && (
            <Box className="admin-image-preview">
              <img src={preview} alt="Preview" className="preview-image" />
            </Box>
          )}
        </div>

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
              Update Admin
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
              Add Admin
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
          <h2 className="admin-table-title">Admins</h2>
          <span className="admin-badge">{admins.length} admins</span>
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
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {admins.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  sx={{
                    color: "#9c8b7a",
                    textAlign: "center",
                    py: 6,
                    borderColor: "#3a2010",
                    fontFamily: "Georgia, serif",
                  }}
                >
                  No admins yet. Add one above.
                </TableCell>
              </TableRow>
            ) : (
              admins.map((admin) => (
                <TableRow
                  key={admin._id}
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
                    {admin.image ? (
                      <img
                        src={`http://localhost:3001/uploads/${admin.image}`}
                        alt={admin.name}
                        className="avatar-image"
                      />
                    ) : (
                      <img
                        src={UserDefaultIcon}
                        alt="Default user"
                        className="avatar-image"
                        style={{
                          width: "48px",
                          height: "48px",
                          padding: "6px",
                          background: "#2c1a0e",
                          borderRadius: "8px",
                        }}
                      />
                    )}
                  </TableCell>
                  <TableCell>{admin.name}</TableCell>
                  <TableCell>{admin.email}</TableCell>
                  <TableCell>{admin.role || "admin"}</TableCell>
                  <TableCell>
                    <div className="admin-action-row">
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => handleEdit(admin)}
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
                        onClick={() => setDeleteTarget(admin._id)}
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

      {/* DELETE DIALOG */}
      <Dialog
        open={deleteTarget !== null}
        onClose={() => {
          setDeleteTarget(null);
          setDeleteError("");
        }}
        sx={{
          "& .MuiPaper-root": {
            backgroundColor: "#0d0d0d",
            color: "#f5f0e8",
          },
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
          ⚠ Delete Admin
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: "#0d0d0d" }}>
          <DialogContentText
            sx={{ color: "#f5f0e8", fontFamily: "Georgia, serif", mb: 2 }}
          >
            Are you sure you want to delete{" "}
            <strong className="highlight-text">
              "{admins.find((admin) => admin._id === deleteTarget)?.name}"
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
