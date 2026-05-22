import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import "../styles/Login.css";

export default function Auth() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email")?.toString().trim();
    const password = formData.get("password")?.toString();

    if (!email || !password) {
      setError("Please enter both email and password.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("http://localhost:3001/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed. Please try again.");
        setLoading(false);
        return;
      }

      localStorage.setItem("adminToken", data.token);
      localStorage.setItem("adminUser", JSON.stringify(data.user));
      navigate("/admin");
    } catch (err) {
      console.error("Login Error:", err);
      setError(
        "Unable to reach the server. Please check if your backend is running.",
      );
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <form onSubmit={handleSubmit} className="login-card auth-card" noValidate>
        <h1 className="login-card-title">Admin Login</h1>
        <p className="login-card-description">
          Please sign in to access the admin panel.
        </p>

        <TextField
          fullWidth
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          autoFocus
          sx={{
            marginBottom: 8,
            input: { color: "#f5f0e8" },
            "& .MuiOutlinedInput-root": {
              color: "#f5f0e8",
              "& fieldset": { borderColor: "#3a2010" },
              "&:hover fieldset": { borderColor: "#c8a96e" },
              "&.Mui-focused fieldset": { borderColor: "#c8a96e" },
            },
            "& .MuiInputLabel-root": { color: "#9c8b7a" },
            "& .MuiInputLabel-root.Mui-focused": { color: "#c8a96e" },
          }}
        />

        <TextField
          fullWidth
          name="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          sx={{
            marginBottom: 16,
            input: { color: "#f5f0e8" },
            "& .MuiOutlinedInput-root": {
              color: "#f5f0e8",
              "& fieldset": { borderColor: "#3a2010" },
              "&:hover fieldset": { borderColor: "#c8a96e" },
              "&.Mui-focused fieldset": { borderColor: "#c8a96e" },
            },
            "& .MuiInputLabel-root": { color: "#9c8b7a" },
            "& .MuiInputLabel-root.Mui-focused": { color: "#c8a96e" },
          }}
        />

        {error && <div className="login-error">{error}</div>}

        <Button
          type="submit"
          fullWidth
          variant="contained"
          disabled={loading}
          sx={{
            background: "#c8a96e",
            color: "#0d0d0d",
            fontWeight: "bold",
            "&:hover": { background: "#b7994e" },
          }}
        >
          {loading ? "Signing In..." : "Sign In"}
        </Button>

        <button
          type="button"
          onClick={() => navigate("/")}
          className="login-home-button"
        >
          Back to Home
        </button>
      </form>
    </div>
  );
}
