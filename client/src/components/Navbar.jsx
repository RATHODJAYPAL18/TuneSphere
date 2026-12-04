import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

function Navbar() {

    const navigate = useNavigate();
    const dropdownRef = useRef(null);

    const {
        user,
        loading,
        isAuthenticated,
        isAdmin,
        authError,
        logout
    } = useAuth();

    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [logoutError, setLogoutError] = useState("");

    // GENERATE USER INITIAL
    const userInitial =
        user?.name?.charAt(0).toUpperCase() || "U";

    // CLOSE DROPDOWN WHEN CLICKING OUTSIDE
    useEffect(() => {

        const handleOutsideClick = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setDropdownOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setDropdownOpen(false);
            }
        };

        document.addEventListener(
            "mousedown",
            handleOutsideClick
        );

        document.addEventListener(
            "keydown",
            handleEscape
        );

        return () => {
            document.removeEventListener(
                "mousedown",
                handleOutsideClick
            );

            document.removeEventListener(
                "keydown",
                handleEscape
            );
        };

    }, []);

    // HANDLE LOGOUT
    const handleLogout = async () => {

        if (loggingOut) return;

        setLoggingOut(true);
        setLogoutError("");

        try {

            await logout();

            setDropdownOpen(false);

            navigate("/login", {
                replace: true,
                state: {
                    message: "You have been logged out successfully."
                }
            });

        } catch (error) {

            setLogoutError(
                error.message ||
                "Logout failed. Please try again."
            );

        } finally {

            setLoggingOut(false);

        }
    };

    return (
        <nav className="ts-navbar">

            {/* BRAND */}
            <Link to="/" className="ts-nav-brand">

                <span className="ts-nav-logo">
                    ♫
                </span>

                <span>TuneSphere</span>

            </Link>

            {/* NAVIGATION */}
           <div className="ts-nav-links">

    <Link to="/" className="ts-nav-link">
        Home
    </Link>

    {isAuthenticated && (
        <Link
            to="/favorites"
            className="ts-nav-link"
        >
            ♥ Liked Songs
        </Link>
    )}

    {isAuthenticated && (
        <Link
            to="/playlists"
            className="ts-nav-link"
        >
            ♫ My Playlists
        </Link>
    )}

</div>

            {/* AUTHENTICATION SECTION */}
            <div className="ts-nav-auth">

                {loading ? (

                    <span className="ts-nav-loading">
                        Loading...
                    </span>

                ) : authError ? (

                    <span className="ts-nav-loading">
                        Session unavailable
                    </span>

                ) : isAuthenticated ? (

                    <>
{isAdmin && (
    <Link
        to="/admin"
        className="ts-admin-label"
    >
        Admin Dashboard
    </Link>
)}

                        {/* USER ACCOUNT DROPDOWN */}
                        <div
                            className="ts-user-dropdown"
                            ref={dropdownRef}
                        >

                            <button
                                type="button"
                                className="ts-user-trigger"
                                onClick={() =>
                                    setDropdownOpen(
                                        previous => !previous
                                    )
                                }
                                aria-expanded={dropdownOpen}
                                aria-label="Toggle account options"
                            >

                                <div className="ts-user-avatar">
                                    {userInitial}
                                </div>

                                <div className="ts-user-details">

                                    <span className="ts-user-name">
                                        {user.name}
                                    </span>

                                    <span className="ts-user-role">
                                        {isAdmin
                                            ? "Admin account"
                                            : "Music listener"}
                                    </span>

                                </div>

                                <span
                                    className={`ts-dropdown-arrow ${
                                        dropdownOpen ? "open" : ""
                                    }`}
                                >
                                    ▾
                                </span>

                            </button>

                            {/* DROPDOWN CONTENT */}
                            {dropdownOpen && (

                                <div className="ts-dropdown-menu">

                                    <div className="ts-dropdown-header">

                                        <div className="ts-user-avatar">
                                            {userInitial}
                                        </div>

                                        <div className="ts-dropdown-details">

                                            <strong>
                                                {user.name}
                                            </strong>

                                            <span>
                                                {user.email}
                                            </span>

                                            <small>
                                                {isAdmin
                                                    ? "Administrator"
                                                    : "Music listener"}
                                            </small>

                                        </div>

                                    </div>

                                    <div className="ts-dropdown-divider" />

                                    {/* FUTURE PROFILE PAGE */}
                                   {/* PROFILE NAVIGATION */}
<button
    type="button"
    className="ts-dropdown-item"
    onClick={() => {
        setDropdownOpen(false);
        navigate("/profile");
    }}
>
    <span>My Profile</span>
    <span>→</span>
</button>

{/* FAVORITES NAVIGATION */}
{/* FAVORITES NAVIGATION */}
<button
    type="button"
    className="ts-dropdown-item"
    onClick={() => {
        setDropdownOpen(false);
        navigate("/favorites");
    }}
>
    <span>♥ Liked Songs</span>
    <span>→</span>
</button>

{/* PLAYLIST NAVIGATION */}
<button
    type="button"
    className="ts-dropdown-item"
    onClick={() => {
        setDropdownOpen(false);
        navigate("/playlists");
    }}
>
    <span>♫ My Playlists</span>
    <span>→</span>
</button>

                                    <div className="ts-dropdown-divider" />

                                    {/* LOGOUT ERROR */}
                                    {logoutError && (
                                        <div
                                            className="ts-logout-error"
                                            role="alert"
                                        >
                                            {logoutError}
                                        </div>
                                    )}

                                    {/* LOGOUT BUTTON */}
                                    <button
                                        type="button"
                                        className="ts-dropdown-item ts-logout-btn"
                                        onClick={handleLogout}
                                        disabled={loggingOut}
                                    >
                                        {loggingOut
                                            ? "Logging out..."
                                            : "Log Out"}
                                    </button>

                                </div>

                            )}

                        </div>

                    </>

                ) : (

                    <>

                        <Link
                            to="/login"
                            className="ts-login-btn"
                        >
                            Log In
                        </Link>

                        <Link
                            to="/register"
                            className="ts-signup-btn"
                        >
                            Sign Up
                        </Link>

                    </>

                )}

            </div>

        </nav>
    );
}

export default Navbar;