import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback
} from "react";

import {
    loginUser,
    logoutUser,
    getUserProfile,
     updateUserProfile
} from "../services/api";

// CREATE AUTHENTICATION CONTEXT
const AuthContext = createContext(null);

// AUTHENTICATION PROVIDER
export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState("");

    // CHECK CURRENT USER SESSION
    const refreshUser = useCallback(async () => {
        try {
            setAuthError("");

            const response = await getUserProfile();

            setUser(response.data);

            return response.data;

        } catch (error) {

            setUser(null);

            if (
                error.status !== 401 &&
                error.status !== 403
            ) {
                setAuthError(
                    "Unable to verify your session."
                );

                console.error(
                    "Session verification failed:",
                    error.message
                );
            }

            return null;

        } finally {
            setLoading(false);
        }
    }, []);

    // RESTORE SESSION ON APPLICATION LOAD
    useEffect(() => {
        refreshUser();
    }, [refreshUser]);

    // LOGIN FUNCTION
    const login = async (credentials) => {
        setAuthError("");

        const response = await loginUser(credentials);

        setUser(response.data);

        return response;
    };

    // LOGOUT FUNCTION
    const logout = async () => {
        setAuthError("");

        const response = await logoutUser();

        setUser(null);

        return response;
    };

    // AUTHENTICATION STATUS
    // UPDATE PROFILE AND GLOBAL USER STATE
const updateProfile = async (profileData) => {

    const response = await updateUserProfile(profileData);

    setUser(previous => ({
        ...previous,
        ...response.data
    }));

    return response;
};
    const isAuthenticated = Boolean(user);

    // ADMINISTRATOR STATUS
    const isAdmin = user?.role === "admin";

    // GLOBAL CONTEXT VALUES
    const value = {
        user,
        loading,
        authError,
        isAuthenticated,
        isAdmin,
        login,
        logout,
        refreshUser,
        updateProfile
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

// CUSTOM AUTHENTICATION HOOK
export function useAuth() {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
}

export default AuthContext;
