import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import MusicPlayer from "./MusicPlayer";

import {
  PlayerProvider,
  usePlayer
} from "../context/PlayerContext";

import "../styles/Layout.css";

function LayoutContent() {

  const {
    currentSong,
    queue,
    setCurrentSong
  } = usePlayer();

  return (
    <div
      className={`ts-shell ${
        currentSong ? "ts-has-player" : ""
      }`}
    >

      <Sidebar />

      <div className="ts-main-content">

        <Navbar />

        <div className="ts-page-content">
          <Outlet />
        </div>

      </div>

      <MusicPlayer
        currentSong={currentSong}
        queue={queue}
        onSongChange={setCurrentSong}
      />

    </div>
  );
}

function AppLayout() {
  return (
    <PlayerProvider>
      <LayoutContent />
    </PlayerProvider>
  );
}

export default AppLayout;
