import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import "../styles/Login.css";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleLogin(event) {
    event.preventDefault();
    console.log("Login attempt:", email, password);
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password.");
      return;
    }

    try {
      console.log("Sending request to server...");
      const response = await axios.post("http://localhost:3001/login", {
        email: email.trim(),
        password: password.trim(),
      });
      console.log("Response:", response.data);
      sessionStorage.setItem("adminUser", JSON.stringify(response.data.user));
      sessionStorage.setItem("adminToken", response.data.token);
      if (response.data.user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to log in. Please check your credentials.",
      );
    }
  }

  return (
    <div className="login-page">
      <form onSubmit={handleLogin} className="login-card">
        <h1 className="login-card-title">Admin Login</h1>
        <p className="login-card-description">
          Enter your email and password to access the admin panel.
        </p>
        <TextField
          fullWidth
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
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
        <TextField
          fullWidth
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          sx={{
            marginBottom: 24,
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
          sx={{
            background: "#c8a96e",
            color: "#0d0d0d",
            fontWeight: "bold",
            "&:hover": { background: "#b7994e" },
          }}
        >
          Sign In
        </Button>
      </form>
    </div>
  );
}
