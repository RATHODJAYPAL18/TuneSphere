
import { useEffect, useRef, useState } from "react";
import "./MusicPlayer.css";

function MusicPlayer({ currentSong, queue, onSongChange }) {
  const audioRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [error, setError] = useState("");

  // Start playback when the selected song changes
  useEffect(() => {
    const audio = audioRef.current;

    if (!audio || !currentSong) return;

    setCurrentTime(0);
    setDuration(0);
    setError("");
    setIsPlaying(false);

    let cancelled = false;

    audio.play().catch((err) => {
      if (!cancelled && err.name !== "AbortError") {
        setError("Unable to start playback. Try pressing Play.");
      }
    });

    return () => {
      cancelled = true;
    };
  }, [currentSong]);

  // Update audio volume and mute status
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = isMuted;
    }
  }, [volume, isMuted, currentSong]);

  // Play or pause
  const togglePlay = async () => {
    const audio = audioRef.current;

    if (!audio) return;

    if (audio.paused) {
      try {
        setError("");
        await audio.play();
      } catch {
        setError("Unable to play this audio file.");
      }
    } else {
      audio.pause();
    }
  };

  // Format seconds into minutes and seconds
  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
  };

  // Seek to a different playback position
  const handleSeek = (event) => {
    const time = Number(event.target.value);

    if (audioRef.current && duration > 0) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  // Change volume
  const handleVolume = (event) => {
    const newVolume = Number(event.target.value);

    setVolume(newVolume);

    if (newVolume > 0) {
      setIsMuted(false);
    }
  };

  // Play next song
  const playNext = () => {
    if (!queue?.length || !currentSong) return;

    const currentIndex = queue.findIndex(
      (song) => song._id === currentSong._id
    );

    let nextIndex;

    if (shuffle && queue.length > 1) {
      const availableSongs = queue.filter(
        (song) => song._id !== currentSong._id
      );

      const randomIndex = Math.floor(
        Math.random() * availableSongs.length
      );

      onSongChange(availableSongs[randomIndex]);
      return;
    }

    nextIndex = (currentIndex + 1) % queue.length;

    if (queue[nextIndex]._id === currentSong._id) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {
          setError("Unable to play this audio file.");
        });
      }
      return;
    }

    onSongChange(queue[nextIndex]);
  };

  // Play previous song
  const playPrevious = () => {
    if (!queue?.length || !currentSong) return;

    if (audioRef.current?.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }

    const currentIndex = queue.findIndex(
      (song) => song._id === currentSong._id
    );

    const previousIndex =
      currentIndex <= 0
        ? queue.length - 1
        : currentIndex - 1;

    if (queue[previousIndex]._id === currentSong._id) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
      }
      return;
    }

    onSongChange(queue[previousIndex]);
  };

  // Handle song completion
  const handleEnded = () => {
    if (repeat && audioRef.current) {
      audioRef.current.currentTime = 0;

      audioRef.current.play().catch(() => {
        setError("Unable to replay this song.");
      });

      return;
    }

    if (queue?.length > 1) {
      playNext();
    } else {
      setIsPlaying(false);
    }
  };

  if (!currentSong) return null;

  return (
    <section className="music-player">

      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        src={currentSong.audioUrl}
        preload="metadata"
        onTimeUpdate={() =>
          setCurrentTime(audioRef.current.currentTime)
        }
        onLoadedMetadata={() => {
          const audioDuration = audioRef.current.duration;

          setDuration(
            Number.isFinite(audioDuration)
              ? audioDuration
              : 0
          );
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={handleEnded}
        onError={() => {
          setError("Unable to load this audio file.");
          setIsPlaying(false);
        }}
      />

      {/* Song information */}
      <div className="player-song-info">

        <img
          src={currentSong.coverImage}
          alt={currentSong.title}
          className="player-cover"
          onError={(event) => {
            event.currentTarget.style.visibility = "hidden";
          }}
          onLoad={(event) => {
            event.currentTarget.style.visibility = "visible";
          }}
        />

        <div className="player-song-details">
          <h4>{currentSong.title}</h4>
          <p>{currentSong.artist}</p>
        </div>

      </div>

      {/* Main playback controls */}
      <div className="player-center">

        <div className="player-controls">

          <button
            className={`control-button ${shuffle ? "active" : ""}`}
            onClick={() => setShuffle(!shuffle)}
            title="Shuffle"
            aria-label="Shuffle"
            aria-pressed={shuffle}
          >
            🔀
          </button>

          <button
            className="control-button"
            onClick={playPrevious}
            title="Previous Song"
            aria-label="Previous Song"
          >
            ⏮
          </button>

          <button
            className="main-play-button"
            onClick={togglePlay}
            title={isPlaying ? "Pause" : "Play"}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? "⏸" : "▶"}
          </button>

          <button
            className="control-button"
            onClick={playNext}
            title="Next Song"
            aria-label="Next Song"
          >
            ⏭
          </button>

          <button
            className={`control-button ${repeat ? "active" : ""}`}
            onClick={() => setRepeat(!repeat)}
            title="Repeat Song"
            aria-label="Repeat Song"
            aria-pressed={repeat}
          >
            🔁
          </button>

        </div>

        {/* Playback progress */}
        <div className="player-progress">

          <span>{formatTime(currentTime)}</span>

          <input
            type="range"
            className="progress-slider"
            min="0"
            max={duration || 0}
            step="0.1"
            value={Math.min(currentTime, duration)}
            onChange={handleSeek}
            disabled={duration === 0}
            aria-label="Playback position"
          />

          <span>{formatTime(duration)}</span>

        </div>

        {error && (
          <p className="player-error">{error}</p>
        )}

      </div>

      {/* Volume controls */}
      <div className="player-volume">

        <button
          className="control-button"
          onClick={() => {
            if (volume === 0) {
              setVolume(0.75);
              setIsMuted(false);
            } else {
              setIsMuted(!isMuted);
            }
          }}
          title={isMuted || volume === 0 ? "Unmute" : "Mute"}
          aria-label={isMuted || volume === 0 ? "Unmute" : "Mute"}
        >
          {isMuted || volume === 0 ? "🔇" : "🔊"}
        </button>

        <input
          type="range"
          className="volume-slider"
          min="0"
          max="1"
          step="0.01"
          value={isMuted ? 0 : volume}
          onChange={handleVolume}
          aria-label="Volume"
        />

        <span>
          {isMuted ? 0 : Math.round(volume * 100)}%
        </span>

      </div>

    </section>
  );
}

export default MusicPlayer;
