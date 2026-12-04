import { useEffect, useState } from "react";

import FavoriteButton from "../components/FavoriteButton";

import { useFavorites } from "../context/FavoritesContext";
import { usePlayer } from "../context/PlayerContext";
import { getSongs } from "../services/api";

const categories = [
  {
    name: "Love Songs",
    icon: "❤️",
    color: "#9d3965"
  },
  {
    name: "Religious / Devotional",
    icon: "🕉️",
    color: "#a46b24"
  },
  {
    name: "Breakup / Sad Songs",
    icon: "💔",
    color: "#405b91"
  },
  {
    name: "Rap / Hip-Hop",
    icon: "🎤",
    color: "#7547a6"
  },
  {
    name: "Workout / Motivation",
    icon: "💪",
    color: "#287758"
  },
  {
    name: "Chill / Lo-fi",
    icon: "🎧",
    color: "#286b85"
  },
  {
    name: "Party / Dance",
    icon: "🎉",
    color: "#a13b55"
  },
  {
    name: "Romantic Classics",
    icon: "🌹",
    color: "#8c3f76"
  }
];

const languages = [
  "All",
  "Hindi",
  "Gujarati",
  "English",
  "Punjabi",
  "Sanskrit"
];

function Home() {

  const { playSong, currentSong } = usePlayer();
  const { error: favoriteError } = useFavorites();

  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState("");

  const [selectedLanguage, setSelectedLanguage] =
    useState("All");

  useEffect(() => {

    const controller = new AbortController();

    setLoading(true);
    setError("");

    const timer = setTimeout(async () => {

      try {

        const response = await getSongs(
          {
            search: search.trim(),
            category: selectedCategory,
            language:
              selectedLanguage === "All"
                ? ""
                : selectedLanguage
          },
          controller.signal
        );

        if (!controller.signal.aborted) {
          setSongs(response.data);
        }

      } catch (err) {

        if (!controller.signal.aborted) {
          setError(err.message);
          setSongs([]);
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };

  }, [search, selectedCategory, selectedLanguage]);

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("");
    setSelectedLanguage("All");
  };

  return (
    <main className="ts-home">

      {/* HERO BANNER */}

      <section className="ts-home-hero">

        <div>

          <span className="ts-home-eyebrow">
            YOUR MUSIC. YOUR UNIVERSE.
          </span>

          <h1>Discover your next favourite.</h1>

          <p>
            Explore songs, discover new music and
            create your perfect playlist.
          </p>

          <button
            className="ts-home-primary"
            onClick={() =>
              document
                .getElementById("music-library")
                ?.scrollIntoView({
                  behavior: "smooth"
                })
            }
          >
            ▶ Explore Music
          </button>

        </div>

        <div
          className="ts-hero-art"
          aria-hidden="true"
        >
          ♫
        </div>

      </section>

      {/* SEARCH BAR */}

      <section className="ts-home-search">

        <input
          type="search"
          placeholder="Search songs or artists..."
          aria-label="Search songs or artists"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <button onClick={resetFilters}>
          Reset Filters
        </button>

      </section>

      {/* LANGUAGE FILTERS */}

      <section className="ts-home-section">

        <h2>Explore Languages</h2>

        <div className="ts-home-languages">

          {languages.map(language => (

            <button
              key={language}
              className={
                selectedLanguage === language
                  ? "active"
                  : ""
              }
              aria-pressed={
                selectedLanguage === language
              }
              onClick={() =>
                setSelectedLanguage(language)
              }
            >
              {language}
            </button>

          ))}

        </div>

      </section>

      {/* CATEGORIES */}

      <section className="ts-home-section">

        <div className="ts-home-heading">

          <h2>Browse Categories</h2>

          <button
            className="ts-home-text-button"
            onClick={() => setSelectedCategory("")}
          >
            All Songs
          </button>

        </div>

        <div className="ts-home-category-grid">

          {categories.map(category => (

            <button
              key={category.name}
              className={`ts-home-category ${
                selectedCategory === category.name
                  ? "active"
                  : ""
              }`}
              style={{
                background: category.color
              }}
              aria-pressed={
                selectedCategory === category.name
              }
              onClick={() =>
                setSelectedCategory(
                  selectedCategory === category.name
                    ? ""
                    : category.name
                )
              }
            >

              <span>{category.icon}</span>

              <strong>{category.name}</strong>

            </button>

          ))}

        </div>

      </section>

      {/* MUSIC LIBRARY */}

      <section
        className="ts-home-section"
        id="music-library"
      >

        <div className="ts-home-heading">

          <h2>
            {selectedCategory || "Discover Music"}
          </h2>

          {!loading && !error && (
            <p>{songs.length} songs</p>
          )}

        </div>

        {loading && <p>Loading music...</p>}

        {error && (
          <p className="error-message">
            {error}
          </p>
        )}

        {favoriteError && (
          <p className="error-message">
            {favoriteError}
          </p>
        )}

        {!loading && !error && songs.length === 0 && (
          <div className="ts-home-empty">
            <h3>No songs found</h3>
            <p>Try another search or category.</p>
            <button onClick={resetFilters}>
              Show All Songs
            </button>
          </div>
        )}

        {!loading && !error && (

          <div className="ts-home-song-grid">

            {songs.map(song => (

              <article
                key={song._id}
                className={`ts-home-song ${
                  currentSong?._id === song._id
                    ? "active"
                    : ""
                }`}
              >

                <div className="ts-home-cover">

                  <span aria-hidden="true">♫</span>

                  {song.coverImage && (
                    <img
                      src={song.coverImage}
                      alt={song.title}
                      loading="lazy"
                      onError={e => {
                        e.currentTarget.style.display =
                          "none";
                      }}
                    />
                  )}

                  <button
                    className="ts-cover-play"
                    aria-label={`Play ${song.title}`}
                    onClick={() => playSong(song, songs)}
                  >
                    ▶
                  </button>

                </div>

                <h3>{song.title}</h3>

                <p>{song.artist}</p>

                <small>
                  {song.language || "Unknown"} ·{" "}
                  {song.genre || "Music"}
                </small>

                <div className="ts-home-song-actions">

                  <button
                    className="ts-home-primary"
                    onClick={() => playSong(song, songs)}
                  >
                    ▶ Play
                  </button>

                  <FavoriteButton song={song} />

                </div>

              </article>

            ))}

          </div>

        )}

      </section>

    </main>
  );
}

export default Home;