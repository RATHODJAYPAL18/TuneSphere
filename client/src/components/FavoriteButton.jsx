import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../context/FavoritesContext";

import "./FavoriteButton.css";

function FavoriteButton({ song }) {

    const navigate = useNavigate();

    const { isAuthenticated } = useAuth();

    const {
        isFavorite,
        toggleFavorite,
        busy,
        loading
    } = useFavorites();

    const liked = isFavorite(song._id);

    const handleClick = async (event) => {

        event.stopPropagation();

        if (!isAuthenticated) {
            navigate("/login", {
                state: {
                    message: "Log in to save your favorite songs."
                }
            });

            return;
        }

        await toggleFavorite(song);
    };

    return (
        <button
            type="button"
            className={`ts-favorite-btn ${liked ? "liked" : ""}`}
            onClick={handleClick}
            disabled={busy || (isAuthenticated && loading)}
            aria-pressed={liked}
            aria-label={
                liked
                    ? "Remove from favorites"
                    : "Add to favorites"
            }
            title={
                liked
                    ? "Remove from favorites"
                    : "Add to favorites"
            }
        >
            {liked ? "♥" : "♡"}
        </button>
    );
}

export default FavoriteButton;
