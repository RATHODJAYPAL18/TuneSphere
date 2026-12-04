import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ProtectedRoute from "./ProtectedRoute";

function AdminRoute({ children }) {

    const { isAdmin } = useAuth();

    return (
        <ProtectedRoute>

            {isAdmin ? (

                children

            ) : (

                <div className="ts-access-denied">

                    <div className="ts-access-card">

                        <div className="ts-access-icon">
                            🔒
                        </div>

                        <span className="ts-access-code">
                            403
                        </span>

                        <h1>Access Denied</h1>

                        <p>
                            You do not have permission to
                            access the administrator dashboard.
                        </p>

                        <Link
                            to="/"
                            className="ts-access-button"
                        >
                            Return to Homepage
                        </Link>

                    </div>

                </div>

            )}

        </ProtectedRoute>
    );
}

export default AdminRoute;
