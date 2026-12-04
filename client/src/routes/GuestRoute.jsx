import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function GuestRoute({ children }) {

    const {
        isAuthenticated,
        loading
    } = useAuth();

    // WAIT FOR SESSION VERIFICATION
    if (loading) {
        return (
            <div className="ts-route-loading">
                <div className="ts-spinner" />
                <p>Checking your session...</p>
            </div>
        );
    }

    // REDIRECT LOGGED-IN USERS
    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    // ALLOW GUEST USERS
    return children;
}

export default GuestRoute;
