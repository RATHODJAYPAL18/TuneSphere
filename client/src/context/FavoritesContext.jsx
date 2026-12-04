import {
    createContext,
    useContext,
    useEffect,
    useState,
    useRef
} from "react";

import { useAuth } from "./AuthContext";

import {
    getFavorites,
    addFavorite,
    removeFavorite
} from "../services/api";

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {

    const { user, isAuthenticated } = useAuth();

    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const sessionRef = useRef(0);
    const busyRef = useRef(false);

    useEffect(() => {

        const session = ++sessionRef.current;

        setFavorites([]);
        setError("");
        setBusy(false);
        busyRef.current = false;

        if (!isAuthenticated) {
            setLoading(false);
            return;
        }

        setLoading(true);

        getFavorites()
            .then(response => {
                if (session === sessionRef.current) {
                    setFavorites(response.data);
                }
            })
            .catch(err => {
                if (session === sessionRef.current) {
                    setError(err.message);
                }
            })
            .finally(() => {
                if (session === sessionRef.current) {
                    setLoading(false);
                }
            });

        return () => {
            sessionRef.current++;
        };

    }, [isAuthenticated, user?.id]);

    const isFavorite = (songId) =>
        favorites.some(song => song._id === songId);

    const toggleFavorite = async (song) => {

        if (!isAuthenticated || busyRef.current || loading) {
            return;
        }

        const session = sessionRef.current;

        busyRef.current = true;
        setBusy(true);
        setError("");

        try {

            if (isFavorite(song._id)) {

                await removeFavorite(song._id);

                if (session === sessionRef.current) {
                    setFavorites(previous =>
                        previous.filter(
                            item => item._id !== song._id
                        )
                    );
                }

            } else {

                await addFavorite(song._id);

                if (session === sessionRef.current) {
                    setFavorites(previous => [
                        song,
                        ...previous.filter(
                            item => item._id !== song._id
                        )
                    ]);
                }

            }

        } catch (err) {

            if (session === sessionRef.current) {
                setError(
                    err.message || "Unable to update favorites"
                );
            }

        } finally {

            if (session === sessionRef.current) {
                busyRef.current = false;
                setBusy(false);
            }

        }
    };

    return (
        <FavoritesContext.Provider
            value={{
                favorites,
                loading,
                error,
                busy,
                isFavorite,
                toggleFavorite
            }}
        >
            {children}
        </FavoritesContext.Provider>
    );
}

export function useFavorites() {
    const context = useContext(FavoritesContext);

    if (!context) {
        throw new Error(
            "useFavorites must be used inside FavoritesProvider"
        );
    }

    return context;
}
