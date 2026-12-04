import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { getUserProfile } from "../services/api";

import "../styles/Profile.css";

function Profile() {

    const {
        user,
        isAdmin,
        updateProfile
    } = useAuth();

    // PROFILE STATES
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    // EDIT PROFILE STATES
    const [isEditing, setIsEditing] = useState(false);
    const [editedName, setEditedName] = useState("");
    const [saving, setSaving] = useState(false);
    const [editError, setEditError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // FETCH USER PROFILE
    useEffect(() => {

        let active = true;

        const fetchProfile = async () => {

            setLoading(true);
            setError("");

            try {

                const response = await getUserProfile();

                if (active) {
                    setProfile(response.data);
                }

            } catch (err) {

                if (active) {
                    setError(
                        err.message ||
                        "Unable to retrieve your profile."
                    );
                }

            } finally {

                if (active) {
                    setLoading(false);
                }

            }

        };

        fetchProfile();

        return () => {
            active = false;
        };

    }, [user?.id, retryCount]);

    // FORMAT DATE
    const formatDate = (date) => {

        if (!date) return "Not available";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not available";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    };

    // START EDITING
    const handleEdit = () => {

        setEditedName(profile.name);
        setEditError("");
        setSuccessMessage("");
        setIsEditing(true);

    };

    // CANCEL EDITING
    const handleCancel = () => {

        if (saving) return;

        setEditedName(profile.name);
        setEditError("");
        setIsEditing(false);

    };

    // SAVE PROFILE CHANGES
    const handleSave = async (event) => {

        event.preventDefault();

        if (saving) return;

        setEditError("");
        setSuccessMessage("");

        const name = editedName.trim();

        // VALIDATE NAME
        if (name.length < 2 || name.length > 50) {

            setEditError(
                "Name must contain 2 to 50 characters."
            );

            return;
        }

        // CHECK WHETHER NAME HAS CHANGED
        if (name === profile.name) {

            setIsEditing(false);

            return;
        }

        setSaving(true);

        try {

            const response = await updateProfile({
                name
            });

            // UPDATE LOCAL PROFILE STATE
            setProfile(previous => ({
                ...previous,
                ...response.data
            }));

            setIsEditing(false);

            setSuccessMessage(
                response.message ||
                "Profile updated successfully."
            );

        } catch (err) {

            setEditError(
                err.errors?.find(
                    item => item.field === "name"
                )?.message ||
                err.message ||
                "Unable to update profile."
            );

        } finally {

            setSaving(false);

        }

    };

    // LOADING STATE
    if (loading) {

        return (
            <div className="ts-route-loading">

                <div className="ts-spinner" />

                <p>Loading your profile...</p>

            </div>
        );

    }

    // ERROR STATE
    if (error || !profile) {

        return (
            <div className="ts-route-loading">

                <p role="alert">
                    {error || "Profile not available."}
                </p>

                <button
                    onClick={() =>
                        setRetryCount(previous => previous + 1)
                    }
                >
                    Try Again
                </button>

                <Link
                    to="/"
                    className="ts-profile-back"
                >
                    Return to Homepage
                </Link>

            </div>
        );

    }

    const userInitial =
        profile.name?.charAt(0).toUpperCase() || "U";

    return (

        <main className="ts-profile-page">

            {/* PAGE HEADER */}
            <div className="ts-profile-heading">

                <div>

                    <h1>My Profile</h1>

                    <p>
                        Manage your TuneSphere account.
                    </p>

                </div>

                <Link
                    to="/"
                    className="ts-profile-back"
                >
                    ← Back to Home
                </Link>

            </div>

            {/* SUCCESS MESSAGE */}
            {successMessage && (

                <div
                    className="ts-profile-success"
                    role="status"
                >

                    <span>
                        ✓ {successMessage}
                    </span>

                    <button
                        type="button"
                        onClick={() =>
                            setSuccessMessage("")
                        }
                        aria-label="Dismiss message"
                    >
                        ×
                    </button>

                </div>

            )}

            {/* PROFILE BANNER */}
            <section className="ts-profile-banner">

                <div className="ts-profile-avatar">
                    {userInitial}
                </div>

                <div className="ts-profile-identity">

                    <span className="ts-profile-label">
                        YOUR PROFILE
                    </span>

                    <h2>{profile.name}</h2>

                    <p>
                        {profile.role === "admin"
                            ? "Administrator"
                            : "Music listener"}
                    </p>

                    <span
                        className={`ts-profile-status ${
                            profile.isActive
                                ? "active"
                                : "inactive"
                        }`}
                    >
                        ● {profile.isActive
                            ? "Active account"
                            : "Inactive account"}
                    </span>

                </div>

            </section>

            {/* ACCOUNT INFORMATION */}
            <section className="ts-profile-card">

                <div className="ts-profile-card-header">

                    <h2>Account Information</h2>

                    {!isEditing && (

                        <button
                            type="button"
                            className="ts-profile-action"
                            onClick={handleEdit}
                        >
                            Edit Profile
                        </button>

                    )}

                </div>

                {/* EDIT PROFILE FORM */}
                {isEditing ? (

                    <form
                        className="ts-profile-edit-form"
                        onSubmit={handleSave}
                        noValidate
                    >

                        {editError && (

                            <div
                                className="ts-profile-edit-error"
                                role="alert"
                            >
                                {editError}
                            </div>

                        )}

                        {/* FULL NAME */}
                        <div className="ts-profile-input-group">

                            <label htmlFor="profileName">
                                Full Name
                            </label>

                            <input
                                type="text"
                                id="profileName"
                                value={editedName}
                                onChange={(event) => {

                                    setEditedName(
                                        event.target.value
                                    );

                                    setEditError("");

                                }}
                                placeholder="Enter your full name"
                                maxLength={50}
                                autoComplete="name"
                                disabled={saving}
                                required
                            />

                            <div className="ts-profile-input-hint">

                                <span>
                                    Enter 2 to 50 characters.
                                </span>

                                <span>
                                    {editedName.length}/50
                                </span>

                            </div>

                        </div>

                        {/* EMAIL - READ ONLY */}
                        <div className="ts-profile-input-group">

                            <label htmlFor="profileEmail">
                                Email Address
                            </label>

                            <input
                                type="email"
                                id="profileEmail"
                                value={profile.email}
                                readOnly
                            />

                            <small>
                                Email address cannot currently
                                be modified.
                            </small>

                        </div>

                        {/* FORM ACTIONS */}
                        <div className="ts-profile-form-actions">

                            <button
                                type="button"
                                className="ts-profile-cancel"
                                onClick={handleCancel}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="ts-profile-save"
                                disabled={
                                    saving ||
                                    editedName.trim() === profile.name
                                }
                            >
                                {saving
                                    ? "Saving Changes..."
                                    : "Save Changes"}
                            </button>

                        </div>

                    </form>

                ) : (

                    /* READ-ONLY ACCOUNT INFORMATION */
                    <div className="ts-profile-grid">

                        <div className="ts-profile-field">

                            <span>Full Name</span>

                            <strong>{profile.name}</strong>

                        </div>

                        <div className="ts-profile-field">

                            <span>Email Address</span>

                            <strong>{profile.email}</strong>

                        </div>

                        <div className="ts-profile-field">

                            <span>Account Role</span>

                            <strong>
                                {profile.role === "admin"
                                    ? "Administrator"
                                    : "User"}
                            </strong>

                        </div>

                        <div className="ts-profile-field">

                            <span>Member Since</span>

                            <strong>
                                {formatDate(profile.createdAt)}
                            </strong>

                        </div>

                        <div className="ts-profile-field">

                            <span>Account Status</span>

                            <strong>
                                {profile.isActive
                                    ? "Active"
                                    : "Inactive"}
                            </strong>

                        </div>

                        <div className="ts-profile-field">

                            <span>Account Type</span>

                            <strong>
                                {profile.role === "admin"
                                    ? "Administrator Account"
                                    : "Standard Account"}
                            </strong>

                        </div>

                    </div>

                )}

            </section>

            {/* ACCOUNT SECURITY */}
            <section className="ts-profile-card">

                <div className="ts-profile-card-header">

                    <h2>Account Security</h2>

                </div>

                <div className="ts-profile-security-row">

                    <div>

                        <h3>Password</h3>

                        <p>
                            Manage your account password.
                        </p>

                    </div>

                    <button
                        className="ts-profile-action"
                        disabled
                    >
                        Change Password
                    </button>

                </div>

                <div className="ts-profile-security-row">

                    <div>

                        <h3>Session Authentication</h3>

                        <p>
                            Your session uses HTTP-only
                            cookie authentication.
                        </p>

                    </div>

                    <span className="ts-profile-security-label">
                        Authenticated
                    </span>

                </div>

            </section>

            {/* ADMINISTRATOR SECTION */}
            {isAdmin && (

                <section className="ts-profile-card">

                    <div className="ts-profile-card-header">

                        <h2>Administrator Access</h2>

                    </div>

                    <div className="ts-profile-security-row">

                        <div>

                            <h3>Admin Dashboard</h3>

                            <p>
                                Access administrator tools
                                and music management.
                            </p>

                        </div>

                        <Link
                            to="/admin"
                            className="ts-profile-admin-link"
                        >
                            Open Dashboard
                        </Link>

                    </div>

                </section>

            )}

        </main>

    );
}

export default Profile;