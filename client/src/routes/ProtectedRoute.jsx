import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children }) {

    const {
        isAuthenticated,
        loading,
        authError,
        refreshUser
    } = useAuth();

    const location = useLocation();

    // WAIT FOR SESSION VERIFICATION
    if (loading) {
        return (
            <div className="ts-route-loading">
                <div className="ts-spinner" />
                <p>Verifying your session...</p>
            </div>
        );
    }

    // HANDLE SESSION VERIFICATION FAILURE
    if (authError) {
        return (
            <div className="ts-route-loading">
                <p>{authError}</p>

                <button onClick={refreshUser}>
                    Try Again
                </button>
            </div>
        );
    }

    // REDIRECT UNAUTHENTICATED USERS
    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
                state={{
                    from: location,
                    message: "Please log in to continue."
                }}
            />
        );
    }

    // ALLOW AUTHENTICATED USERS
    return children;
}

export default ProtectedRoute;
