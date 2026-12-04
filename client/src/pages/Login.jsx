import { useState } from "react";
import {
    Link,
    useNavigate,
    useLocation
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import "../styles/Auth.css";

function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login, loading: authLoading } = useAuth();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});

    const [successMessage, setSuccessMessage] = useState(
        location.state?.message || ""
    );

    // HANDLE INPUT CHANGES
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

        setError("");
        setSuccessMessage("");

        setFieldErrors((previous) => ({
            ...previous,
            [name]: ""
        }));
    };

    // FRONTEND VALIDATION
    const validateForm = () => {
        const errors = {};

        if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                formData.email.trim()
            )
        ) {
            errors.email = "Enter a valid email address.";
        }

        if (!formData.password) {
            errors.password = "Password is required.";
        } else if (
            new TextEncoder().encode(formData.password).length > 72
        ) {
            errors.password = "Invalid password length.";
        }

        setFieldErrors(errors);

        return Object.keys(errors).length === 0;
    };

    // HANDLE LOGIN
    const handleSubmit = async (event) => {
        event.preventDefault();

        if (loading || authLoading) return;

        setError("");
        setSuccessMessage("");

        if (!validateForm()) return;

        setLoading(true);

        try {
            await login({
                email: formData.email.trim().toLowerCase(),
                password: formData.password
            });

            // JWT is stored in an HTTP-only cookie
            // Redirect to homepage after successful login

           const requestedPath = location.state?.from?.pathname;

const allowedPaths = [
    "/profile",
    "/favorites",
    "/playlists",
    "/admin"
];

const redirectPath = allowedPaths.includes(requestedPath)
    ? requestedPath
    : "/";

navigate(redirectPath, {
    replace: true
});

        } catch (err) {
            if (Array.isArray(err.errors) && err.errors.length) {
                const errors = {};

                err.errors.forEach((item) => {
                    errors[item.field] = item.message;
                });

                setFieldErrors(errors);
            }

            setError(
                err.message ||
                "Login failed. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">

            {/* BRAND */}
            <Link to="/" className="auth-brand">
                <span className="auth-brand-icon">♫</span>
                TuneSphere
            </Link>

            <div className="auth-card">

                {/* HEADER */}
                <div className="auth-header">
                    <h1>Welcome back</h1>

                    <p>
                        Log in to continue your music journey.
                    </p>
                </div>

                {/* SUCCESS MESSAGE */}
                {successMessage && (
                    <div className="auth-success" role="status">
                        {successMessage}
                    </div>
                )}

                {/* ERROR MESSAGE */}
                {error && (
                    <div className="auth-error" role="alert">
                        {error}
                    </div>
                )}

                {/* LOGIN FORM */}
                <form
                    className="auth-form"
                    onSubmit={handleSubmit}
                    noValidate
                >

                    {/* EMAIL */}
                    <div className="form-group">

                        <label htmlFor="email">
                            Email address
                        </label>

                        <input
                            type="email"
                            id="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            autoComplete="email"
                            required
                            disabled={loading}
                        />

                        {fieldErrors.email && (
                            <span className="field-error">
                                {fieldErrors.email}
                            </span>
                        )}

                    </div>

                    {/* PASSWORD */}
                    <div className="form-group">

                        <label htmlFor="password">
                            Password
                        </label>

                        <div className="password-wrapper">

                            <input
                                type={
                                    showPassword
                                        ? "text"
                                        : "password"
                                }
                                id="password"
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="current-password"
                                required
                                disabled={loading}
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowPassword(
                                        !showPassword
                                    )
                                }
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>

                        </div>

                        {fieldErrors.password && (
                            <span className="field-error">
                                {fieldErrors.password}
                            </span>
                        )}

                    </div>

                    {/* LOGIN BUTTON */}
                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading|| authLoading}
                    >
                        {loading
                            ? "Logging in..."
                            : "Log In"}
                    </button>

                </form>

                {/* REGISTRATION LINK */}
                <div className="auth-footer">
                    Don't have an account?{" "}
                    <Link to="/register">
                        Sign up
                    </Link>
                </div>

            </div>

            <p className="auth-copyright">
                © 2026 TuneSphere
            </p>

        </div>
    );
}

export default Login;