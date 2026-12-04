import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/api";
import "../styles/Auth.css";


function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});

    // HANDLE INPUT CHANGES
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

        setError("");

        setFieldErrors((previous) => ({
            ...previous,
            [name]: ""
        }));
    };

    // FRONTEND VALIDATION
    const validateForm = () => {
        const errors = {};

        if (
            formData.name.trim().length < 2 ||
            formData.name.trim().length > 50
        ) {
            errors.name =
                "Name must contain 2 to 50 characters.";
        }

        if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                formData.email.trim()
            )
        ) {
            errors.email = "Enter a valid email address.";
        }

        if (formData.password.length < 8) {
            errors.password =
                "Password must contain at least 8 characters.";
        } else if (
            new TextEncoder().encode(formData.password).length > 72
        ) {
            errors.password =
                "Password must not exceed 72 bytes.";
        }

        if (
            formData.password !== formData.confirmPassword
        ) {
            errors.confirmPassword =
                "Passwords do not match.";
        }

        setFieldErrors(errors);

        return Object.keys(errors).length === 0;
    };

    // HANDLE REGISTRATION
    const handleSubmit = async (event) => {
        event.preventDefault();

        if (loading) return;

        setError("");

        if (!validateForm()) return;

        setLoading(true);

        try {
            const response = await registerUser({
                name: formData.name.trim(),
                email: formData.email.trim().toLowerCase(),
                password: formData.password
            });

            navigate("/login", {
                replace: true,
                state: {
                    message:
                        response.message ||
                        "Registration successful. Please log in."
                }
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
                "Registration failed. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">

            <Link to="/" className="auth-brand">
                <span className="auth-brand-icon">♫</span>
                TuneSphere
            </Link>

            <div className="auth-card">

                <div className="auth-header">
                    <h1>Create your account</h1>

                    <p>
                        Your music. Your playlists. Your universe.
                    </p>
                </div>

                {error && (
                    <div className="auth-error" role="alert">
                        {error}
                    </div>
                )}

                <form
                    className="auth-form"
                    onSubmit={handleSubmit}
                    noValidate
                >

                    {/* FULL NAME */}
                    <div className="form-group">

                        <label htmlFor="name">
                            Full name
                        </label>

                        <input
                            type="text"
                            id="name"
                            name="name"
                            placeholder="Enter your full name"
                            value={formData.name}
                            onChange={handleChange}
                            autoComplete="name"
                            maxLength={50}
                            required
                            disabled={loading}
                        />

                        {fieldErrors.name && (
                            <span className="field-error">
                                {fieldErrors.name}
                            </span>
                        )}

                    </div>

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
                                placeholder="Create a password"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                required
                                disabled={loading}
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowPassword(!showPassword)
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

                        {fieldErrors.password ? (
                            <span className="field-error">
                                {fieldErrors.password}
                            </span>
                        ) : (
                            <small className="field-hint">
                                Minimum 8 characters
                            </small>
                        )}

                    </div>

                    {/* CONFIRM PASSWORD */}
                    <div className="form-group">

                        <label htmlFor="confirmPassword">
                            Confirm password
                        </label>

                        <div className="password-wrapper">

                            <input
                                type={
                                    showConfirmPassword
                                        ? "text"
                                        : "password"
                                }
                                id="confirmPassword"
                                name="confirmPassword"
                                placeholder="Confirm your password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                autoComplete="new-password"
                                required
                                disabled={loading}
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowConfirmPassword(
                                        !showConfirmPassword
                                    )
                                }
                                aria-label={
                                    showConfirmPassword
                                        ? "Hide confirm password"
                                        : "Show confirm password"
                                }
                            >
                                {showConfirmPassword
                                    ? "Hide"
                                    : "Show"}
                            </button>

                        </div>

                        {fieldErrors.confirmPassword && (
                            <span className="field-error">
                                {fieldErrors.confirmPassword}
                            </span>
                        )}

                    </div>

                    {/* REGISTER BUTTON */}
                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Creating account..."
                            : "Create Account"}
                    </button>

                </form>

                <div className="auth-footer">
                    Already have an account?{" "}
                    <Link to="/login">
                        Log in
                    </Link>
                </div>

            </div>

            <p className="auth-copyright">
                © 2026 TuneSphere
            </p>

        </div>
    );
}

export default Register;
