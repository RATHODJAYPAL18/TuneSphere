import { Link } from "react-router-dom";

import { useFavorites } from "../context/FavoritesContext";
import { usePlayer } from "../context/PlayerContext";

import FavoriteButton from "../components/FavoriteButton";

import "../styles/Favorites.css";

function Favorites() {

    const { favorites, loading, error } = useFavorites();

    const { playSong: playGlobalSong } = usePlayer();

    // PLAY SONG USING GLOBAL PLAYER
    const playSong = (song) => {
        playGlobalSong(song, favorites);
    };

    return (
        <main className="ts-favorites-page">

            <section className="ts-favorites-banner">

                <div className="ts-favorites-icon">
                    ♥
                </div>

                <div>
                    <span>YOUR LIBRARY</span>

                    <h1>Liked Songs</h1>

                    <p>
                        Your favorite music · {favorites.length} songs
                    </p>
                </div>

            </section>

            {loading && (
                <p>Loading your favorites...</p>
            )}

            {error && (
                <p role="alert" style={{ color: "#f87171" }}>
                    {error}
                </p>
            )}

            {!loading && !error && favorites.length === 0 && (

                <div className="ts-favorites-empty">

                    <h2>No favorite songs yet</h2>

                    <p>
                        Like songs to save them in your library.
                    </p>

                    <Link to="/">Explore Music</Link>

                </div>

            )}

            <div className="ts-favorites-list">

                {favorites.map((song, index) => (

                    <div
                        className="ts-favorites-row"
                        key={song._id}
                    >

                        <span className="ts-favorites-index">
                            {index + 1}
                        </span>

                        {song.coverImage && (

                            <img
                                src={song.coverImage}
                                alt={song.title}
                                onError={event => {
                                    event.currentTarget.style.visibility =
                                        "hidden";
                                }}
                            />

                        )}

                        <div className="ts-favorites-details">

                            <h3>{song.title}</h3>

                            <p>{song.artist}</p>

                        </div>

                        <FavoriteButton song={song} />

                        <button
                            type="button"
                            className="ts-favorites-play"
                            onClick={() => playSong(song)}
                            aria-label={`Play ${song.title}`}
                        >
                            ▶
                        </button>

                    </div>

                ))}

            </div>

        </main>
    );
}

export default Favorites;
