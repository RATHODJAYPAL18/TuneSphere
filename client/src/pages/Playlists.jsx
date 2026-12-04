import { useEffect, useState } from "react";

import {
    getPlaylists,
    createPlaylist,
    deletePlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
    getSongs
} from "../services/api";

import { usePlayer } from "../context/PlayerContext";

import "../styles/Playlists.css";

function Playlists() {

    // GLOBAL MUSIC PLAYER
    const { playSong: playGlobalSong } = usePlayer();

    // PLAYLIST STATES
    const [playlists, setPlaylists] = useState([]);
    const [songs, setSongs] = useState([]);
    const [name, setName] = useState("");
    const [selectedId, setSelectedId] = useState("");
    const [songId, setSongId] = useState("");

    // UI STATES
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const selected = playlists.find(
        item => item._id === selectedId
    );

    // LOAD PLAYLISTS AND MUSIC LIBRARY
    useEffect(() => {

        let active = true;

        Promise.all([
            getPlaylists(),
            getSongs()
        ])
            .then(([playlistResponse, songResponse]) => {

                if (!active) return;

                setPlaylists(playlistResponse.data);
                setSongs(songResponse.data);

                if (playlistResponse.data.length) {

                    setSelectedId(
                        playlistResponse.data[0]._id
                    );

                }

            })
            .catch(err => {

                if (active) setError(err.message);

            })
            .finally(() => {

                if (active) setLoading(false);

            });

        return () => {
            active = false;
        };

    }, []);

    // COMMON REQUEST HANDLER
    const runAction = async (action) => {

        if (busy) return;

        setBusy(true);
        setError("");
        setMessage("");

        try {

            await action();

        } catch (err) {

            setError(err.message);

        } finally {

            setBusy(false);

        }

    };

    // CREATE PLAYLIST
    const handleCreate = (event) => {

        event.preventDefault();

        runAction(async () => {

            const response = await createPlaylist(
                name.trim()
            );

            setPlaylists(previous => [
                response.data,
                ...previous
            ]);

            setSelectedId(response.data._id);
            setName("");
            setSongId("");
            setMessage("Playlist created successfully.");

        });

    };

    // UPDATE PLAYLIST STATE
    const updatePlaylist = (updated) => {

        setPlaylists(previous =>
            previous.map(item =>
                item._id === updated._id
                    ? updated
                    : item
            )
        );

    };

    // ADD SONG TO PLAYLIST
    const handleAddSong = () => {

        if (!selectedId || !songId) return;

        runAction(async () => {

            const response = await addSongToPlaylist(
                selectedId,
                songId
            );

            updatePlaylist(response.data);
            setSongId("");
            setMessage("Song added successfully.");

        });

    };

    // REMOVE SONG FROM PLAYLIST
    const handleRemoveSong = (id) => {

        runAction(async () => {

            const response = await removeSongFromPlaylist(
                selectedId,
                id
            );

            updatePlaylist(response.data);
            setMessage("Song removed successfully.");

        });

    };

    // DELETE PLAYLIST
    const handleDelete = () => {

        if (!selected) return;

        if (!window.confirm(`Delete "${selected.name}"?`)) {
            return;
        }

        runAction(async () => {

            await deletePlaylist(selectedId);

            const remaining = playlists.filter(
                item => item._id !== selectedId
            );

            setPlaylists(remaining);
            setSelectedId(remaining[0]?._id || "");
            setSongId("");
            setMessage("Playlist deleted successfully.");

        });

    };

    // PLAY MUSIC USING GLOBAL PLAYER
    const playSong = (song) => {

        if (!selected) return;

        playGlobalSong(song, selected.songs);

    };

    return (

        <main className="ts-playlists-page">

            {/* PAGE HEADER */}

            <header className="ts-playlists-banner">

                <span>YOUR MUSIC LIBRARY</span>

                <h1>My Playlists</h1>

                <p>Create your own music collection.</p>

            </header>

            {/* ERROR MESSAGE */}

            {error && (

                <p className="ts-pl-error" role="alert">
                    {error}
                </p>

            )}

            {/* SUCCESS MESSAGE */}

            {message && (

                <p className="ts-pl-success" role="status">
                    {message}
                </p>

            )}

            {loading ? (

                <p>Loading playlists...</p>

            ) : (

                <div className="ts-playlists-layout">

                    {/* PLAYLIST SIDEBAR */}

                    <aside className="ts-pl-sidebar">

                        <h2>Your Playlists</h2>

                        <form onSubmit={handleCreate}>

                            <input
                                value={name}
                                onChange={e =>
                                    setName(e.target.value)
                                }
                                placeholder="New playlist name"
                                minLength={2}
                                maxLength={50}
                                required
                                disabled={busy}
                            />

                            <button
                                type="submit"
                                disabled={
                                    busy ||
                                    name.trim().length < 2
                                }
                            >
                                + Create Playlist
                            </button>

                        </form>

                        {playlists.map(playlist => (

                            <button
                                key={playlist._id}
                                disabled={busy}
                                className={`ts-pl-item ${
                                    selectedId === playlist._id
                                        ? "active"
                                        : ""
                                }`}
                                onClick={() => {
                                    setSelectedId(playlist._id);
                                    setSongId("");
                                }}
                            >

                                <span>
                                    ♫ {playlist.name}
                                </span>

                                <small>
                                    {playlist.songs.length} songs
                                </small>

                            </button>

                        ))}

                    </aside>

                    {/* SELECTED PLAYLIST */}

                    <section className="ts-pl-content">

                        {!selected ? (

                            <div className="ts-pl-empty">

                                <h2>No playlist selected</h2>

                                <p>
                                    Create a playlist to get started.
                                </p>

                            </div>

                        ) : (

                            <>

                                {/* PLAYLIST HEADER */}

                                <div className="ts-pl-heading">

                                    <div>

                                        <h2>{selected.name}</h2>

                                        <p>
                                            {selected.songs.length} songs
                                        </p>

                                    </div>

                                    <button
                                        className="ts-pl-delete"
                                        onClick={handleDelete}
                                        disabled={busy}
                                    >
                                        Delete Playlist
                                    </button>

                                </div>

                                {/* ADD SONG SECTION */}

                                <div className="ts-pl-add">

                                    <select
                                        value={songId}
                                        onChange={e =>
                                            setSongId(e.target.value)
                                        }
                                        disabled={busy}
                                    >

                                        <option value="">
                                            Select a song
                                        </option>

                                        {songs
                                            .filter(song =>
                                                !selected.songs.some(
                                                    item =>
                                                        item._id === song._id
                                                )
                                            )
                                            .map(song => (

                                                <option
                                                    key={song._id}
                                                    value={song._id}
                                                >
                                                    {song.title} - {song.artist}
                                                </option>

                                            ))}

                                    </select>

                                    <button
                                        onClick={handleAddSong}
                                        disabled={busy || !songId}
                                    >
                                        + Add Song
                                    </button>

                                </div>

                                {/* EMPTY PLAYLIST */}

                                {selected.songs.length === 0 && (

                                    <div className="ts-pl-empty">

                                        <h3>Your playlist is empty</h3>

                                        <p>
                                            Add songs from the music library.
                                        </p>

                                    </div>

                                )}

                                {/* PLAYLIST SONGS */}

                                {selected.songs.map(song => (

                                    <div
                                        className="ts-pl-song"
                                        key={song._id}
                                    >

                                        {song.coverImage && (

                                            <img
                                                src={song.coverImage}
                                                alt={song.title}
                                                onError={e => {
                                                    e.currentTarget.style.visibility =
                                                        "hidden";
                                                }}
                                            />

                                        )}

                                        <div className="ts-pl-song-info">

                                            <strong>
                                                {song.title}
                                            </strong>

                                            <small>
                                                {song.artist}
                                            </small>

                                        </div>

                                        {/* GLOBAL PLAY BUTTON */}

                                        <button
                                            onClick={() => playSong(song)}
                                            aria-label={`Play ${song.title}`}
                                        >
                                            ▶
                                        </button>

                                        {/* REMOVE SONG BUTTON */}

                                        <button
                                            className="ts-pl-delete"
                                            disabled={busy}
                                            onClick={() =>
                                                handleRemoveSong(song._id)
                                            }
                                        >
                                            Remove
                                        </button>

                                    </div>

                                ))}

                            </>

                        )}

                    </section>

                </div>

            )}

        </main>

    );

}

export default Playlists;