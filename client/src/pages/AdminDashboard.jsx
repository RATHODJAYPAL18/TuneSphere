import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

import {
  getAdminCatalogue,
  uploadSongFiles,
  createSong,
  updateSong,
  deleteSong
} from "../services/api";

import "./AdminDashboard.css";

// AVAILABLE CATEGORIES
const categories = [
  "Love Songs",
  "Religious / Devotional",
  "Breakup / Sad Songs",
  "Rap / Hip-Hop",
  "Workout / Motivation",
  "Chill / Lo-fi",
  "Party / Dance",
  "Romantic Classics"
];

// AVAILABLE LANGUAGES
const languages = [
  "Hindi",
  "Gujarati",
  "English",
  "Punjabi",
  "Sanskrit"
];

// INITIAL FORM VALUES
const initialForm = {
  title: "",
  artist: "",
  album: "Single",
  genre: "Other",
  language: "Hindi",
  duration: "",
  categories: []
};

function AdminDashboard() {

  const { user } = useAuth();

  // DASHBOARD STATES
  const [songs, setSongs] = useState([]);
  const [stats, setStats] = useState({});
  const [form, setForm] = useState(initialForm);

  // FILE UPLOAD STATES
  const [audio, setAudio] = useState(null);
  const [cover, setCover] = useState(null);
  const [fileKey, setFileKey] = useState(0);

  // MANAGEMENT STATES
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  // NOTIFICATION STATES
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");


  // =========================
  // LOAD DASHBOARD DATA
  // =========================

  const loadDashboard = async () => {

    const response = await getAdminCatalogue();

    setSongs(response.data);
    setStats(response.stats);

  };

  useEffect(() => {

    loadDashboard()
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));

  }, []);


  // =========================
  // HANDLE FORM INPUTS
  // =========================

  const handleChange = event => {

    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));

  };


  // =========================
  // SELECT CATEGORIES
  // =========================

  const toggleCategory = category => {

    setForm(previous => ({

      ...previous,

      categories: previous.categories.includes(category)
        ? previous.categories.filter(
            item => item !== category
          )
        : [...previous.categories, category]

    }));

  };


  // =========================
  // RESET FORM
  // =========================

  const resetForm = () => {

    setForm(initialForm);
    setEditingId(null);
    setAudio(null);
    setCover(null);

    setFileKey(previous => previous + 1);

  };


  // =========================
  // UPLOAD AND SAVE SONG
  // =========================

  const handleSubmit = async event => {

    event.preventDefault();

    if (busy) return;

    setError("");
    setMessage("");

    // VALIDATE TITLE AND ARTIST
    if (!form.title.trim() || !form.artist.trim()) {

      setError("Song title and artist are required.");

      return;

    }

    // VALIDATE CATEGORIES
    if (form.categories.length === 0) {

      setError("Select at least one category.");

      return;

    }

    // VALIDATE NEW SONG FILES
    if (!editingId && (!audio || !cover)) {

      setError("Select both audio and cover files.");

      return;

    }

    // VALIDATE REPLACEMENT FILES
    if ((audio && !cover) || (!audio && cover)) {

      setError("Select both files when replacing media.");

      return;

    }

    // VALIDATE DURATION
    const duration = Number(form.duration || 0);

    if (!Number.isFinite(duration) || duration < 0) {

      setError("Enter a valid song duration.");

      return;

    }

    // VALIDATE FILE SIZE
    const maxSize = 20 * 1024 * 1024;

    if (
      (audio && audio.size > maxSize) ||
      (cover && cover.size > maxSize)
    ) {

      setError("Each file must be smaller than 20 MB.");

      return;

    }

    setBusy(true);

    try {

      let media = {};

      // UPLOAD FILES TO CLOUDINARY
      if (audio && cover) {

        setStatus("Uploading files to Cloudinary...");

        const uploaded = await uploadSongFiles(
          audio,
          cover
        );

        media = {
          audioUrl: uploaded.audioUrl,
          coverImage: uploaded.coverImage
        };

      }

      // PREPARE SONG DATA
      const songData = {

        ...form,

        title: form.title.trim(),
        artist: form.artist.trim(),
        album: form.album.trim() || "Single",
        genre: form.genre.trim() || "Other",

        duration,

        ...media

      };

      setStatus("Saving song to MongoDB...");

      // UPDATE OR CREATE SONG
      if (editingId) {

        await updateSong(editingId, songData);

        setMessage("Song updated successfully.");

      } else {

        await createSong(songData);

        setMessage("Song published successfully.");

      }

      resetForm();

      // REFRESH DASHBOARD
      try {
        await loadDashboard();
      } catch {
        setError(
          "Song saved, but catalogue refresh failed. Refresh the page."
        );
      }

    } catch (err) {

      setError(
        err.message || "Unable to save song."
      );

    } finally {

      setBusy(false);
      setStatus("");

    }

  };


  // =========================
  // EDIT EXISTING SONG
  // =========================

  const handleEdit = song => {

    setEditingId(song._id);

    setForm({

      title: song.title,
      artist: song.artist,
      album: song.album || "Single",
      genre: song.genre || "Other",
      language: song.language || "Hindi",
      duration: song.duration || "",
      categories: song.categories || []

    });

    setAudio(null);
    setCover(null);

    setFileKey(previous => previous + 1);

    setError("");
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

  };


  // =========================
  // PUBLISH / UNPUBLISH SONG
  // =========================

  const handlePublish = async song => {

    if (busy) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {

      await updateSong(song._id, {
        isPublished: !song.isPublished
      });

      setMessage(
        song.isPublished
          ? "Song unpublished successfully."
          : "Song published successfully."
      );

      await loadDashboard();

    } catch (err) {

      setError(err.message);

    } finally {

      setBusy(false);

    }

  };


  // =========================
  // DELETE SONG
  // =========================

  const handleDelete = async song => {

    if (busy) return;

    const confirmed = window.confirm(
      `Delete "${song.title}" from the music catalogue?`
    );

    if (!confirmed) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {

      await deleteSong(song._id);

      if (editingId === song._id) {
        resetForm();
      }

      setMessage("Song deleted successfully.");

      await loadDashboard();

    } catch (err) {

      setError(err.message);

    } finally {

      setBusy(false);

    }

  };


  // =========================
  // SEARCH SONGS
  // =========================

  const filteredSongs = songs.filter(song =>

    `${song.title} ${song.artist}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())

  );


  // =========================
  // DASHBOARD STATISTICS
  // =========================

  const dashboardStats = [

    {
      icon: "🎵",
      label: "Total Songs",
      value: stats.totalSongs
    },

    {
      icon: "✅",
      label: "Published Songs",
      value: stats.publishedSongs
    },

    {
      icon: "📁",
      label: "Unpublished Songs",
      value: stats.unpublishedSongs
    },

    {
      icon: "👥",
      label: "Registered Users",
      value: stats.totalUsers
    },

    {
      icon: "🎧",
      label: "Total Playlists",
      value: stats.totalPlaylists
    }

  ];


  // =========================
  // DASHBOARD INTERFACE
  // =========================

  return (

    <main className="ts-admin-page">

      {/* DASHBOARD HEADER */}

      <header className="ts-admin-banner">

        <span>ADMIN CONTROL PANEL</span>

        <h1>Admin Dashboard</h1>

        <p>
          Welcome, {user?.name}.
          Manage your TuneSphere music platform.
        </p>

      </header>


      {/* DASHBOARD STATISTICS */}

      <section className="ts-admin-stats">

        {dashboardStats.map(item => (

          <div
            className="ts-stat-card"
            key={item.label}
          >

            <span>{item.icon}</span>

            <p>{item.label}</p>

            <h2>{item.value ?? "—"}</h2>

          </div>

        ))}

      </section>


      {/* NOTIFICATIONS */}

      {error && (

        <div
          className="ts-admin-error"
          role="alert"
        >
          {error}
        </div>

      )}

      {message && (

        <div
          className="ts-admin-success"
          role="status"
        >
          {message}
        </div>

      )}

      {status && (

        <div
          className="ts-admin-status"
          role="status"
        >
          {status}
        </div>

      )}


      {/* UPLOAD FORM */}

      <section className="ts-admin-panel">

        <h2>
          {editingId ? "Edit Song" : "Upload New Song"}
        </h2>

        <form onSubmit={handleSubmit}>

          <fieldset disabled={busy}>

            <div className="ts-admin-form-grid">

              <label>

                Song Title

                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter song title"
                  required
                />

              </label>

              <label>

                Artist Name

                <input
                  name="artist"
                  value={form.artist}
                  onChange={handleChange}
                  placeholder="Enter artist name"
                  required
                />

              </label>

              <label>

                Album

                <input
                  name="album"
                  value={form.album}
                  onChange={handleChange}
                  placeholder="Album name"
                />

              </label>

              <label>

                Genre

                <input
                  name="genre"
                  value={form.genre}
                  onChange={handleChange}
                  placeholder="Music genre"
                />

              </label>

              <label>

                Language

                <select
                  name="language"
                  value={form.language}
                  onChange={handleChange}
                >

                  {languages.map(language => (

                    <option
                      key={language}
                      value={language}
                    >
                      {language}
                    </option>

                  ))}

                </select>

              </label>

              <label>

                Duration (seconds)

                <input
                  type="number"
                  name="duration"
                  min="0"
                  step="1"
                  value={form.duration}
                  onChange={handleChange}
                  placeholder="Optional"
                />

              </label>

            </div>


            {/* CATEGORY SELECTION */}

            <h3>Song Categories</h3>

            <div className="ts-admin-categories">

              {categories.map(category => (

                <button

                  key={category}

                  type="button"

                  className={
                    form.categories.includes(category)
                      ? "selected"
                      : ""
                  }

                  aria-pressed={
                    form.categories.includes(category)
                  }

                  onClick={() =>
                    toggleCategory(category)
                  }

                >

                  {category}

                </button>

              ))}

            </div>


            {/* MEDIA REPLACEMENT INFORMATION */}

            {editingId && (

              <p className="ts-admin-hint">

                Leave both files empty to keep existing
                audio and cover.

                Select both files to replace media.

              </p>

            )}


            {/* FILE UPLOAD SECTION */}

            <div
              className="ts-admin-file-grid"
              key={fileKey}
            >

              <label className="ts-admin-file">

                <strong>🎵 Audio File</strong>

                <small>
                  Select MP3 or supported audio
                </small>

                <input
                  type="file"
                  accept="audio/*,.mp3"
                  onChange={event =>
                    setAudio(
                      event.target.files[0] || null
                    )
                  }
                />

              </label>

              <label className="ts-admin-file">

                <strong>🖼️ Cover Image</strong>

                <small>
                  Select JPG, PNG or WebP
                </small>

                <input
                  type="file"
                  accept="image/*"
                  onChange={event =>
                    setCover(
                      event.target.files[0] || null
                    )
                  }
                />

              </label>

            </div>


            {/* FORM BUTTONS */}

            <div className="ts-admin-actions">

              <button
                type="submit"
                className="ts-admin-primary"
              >

                {busy
                  ? "Processing..."
                  : editingId
                    ? "Save Changes"
                    : "Upload & Publish Song"}

              </button>

              {editingId && (

                <button
                  type="button"
                  className="ts-admin-secondary"
                  onClick={resetForm}
                >

                  Cancel Editing

                </button>

              )}

            </div>

          </fieldset>

        </form>

      </section>


      {/* MUSIC CATALOGUE */}

      <section className="ts-admin-panel">

        <div className="ts-admin-catalogue-heading">

          <h2>Music Catalogue</h2>

          <span>
            {filteredSongs.length} of {songs.length} songs
          </span>

        </div>


        {/* CATALOGUE SEARCH */}

        <input
          type="search"
          className="ts-admin-search"
          placeholder="Search songs or artists..."
          value={search}
          onChange={event =>
            setSearch(event.target.value)
          }
        />


        {/* LOADING STATE */}

        {loading && (
          <p>Loading music catalogue...</p>
        )}


        {/* EMPTY STATE */}

        {!loading && filteredSongs.length === 0 && (

          <p>No songs found.</p>

        )}


        {/* SONG LIST */}

        {filteredSongs.map(song => (

          <div
            className="ts-admin-song"
            key={song._id}
          >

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

            <div className="ts-admin-song-info">

              <strong>{song.title}</strong>

              <small>
                {song.artist} · {song.language}
              </small>

              <span
                className={
                  song.isPublished
                    ? "ts-published"
                    : "ts-unpublished"
                }
              >

                {song.isPublished
                  ? "Published"
                  : "Unpublished"}

              </span>

            </div>


            {/* SONG MANAGEMENT BUTTONS */}

            <div className="ts-admin-song-actions">

              <button
                disabled={busy}
                onClick={() => handleEdit(song)}
              >
                Edit
              </button>

              <button
                disabled={busy}
                onClick={() => handlePublish(song)}
              >

                {song.isPublished
                  ? "Unpublish"
                  : "Publish"}

              </button>

              <button
                disabled={busy}
                className="ts-admin-delete"
                onClick={() => handleDelete(song)}
              >
                Delete
              </button>

            </div>

          </div>

        ))}

      </section>

    </main>

  );

}

export default AdminDashboard;