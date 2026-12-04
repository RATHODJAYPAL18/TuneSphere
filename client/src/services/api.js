const API_URL = (
    import.meta.env.VITE_API_URL ||
    (
        import.meta.env.PROD
            ? "/api"
            : "http://localhost:5000/api"
    )
).replace(/\/+$/, "");

// CENTRALIZED API REQUEST FUNCTION
const apiRequest = async (endpoint, options = {}) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,

        credentials: "include",

        headers: {
            ...(options.body &&
                !(options.body instanceof FormData)
                ? { "Content-Type": "application/json" }
                : {}),

            ...options.headers
        }
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || data?.success === false) {
        const error = new Error(
            data?.message || "Something went wrong"
        );

        error.status = response.status;
        error.errors = data?.errors || [];

        throw error;
    }

    if (data === null) {
        throw new Error("Invalid server response");
    }

    return data;
};

// REGISTER USER
export const registerUser = (userData) => {
    return apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(userData)
    });
};

// LOGIN USER
export const loginUser = (credentials) => {
    return apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials)
    });
};

// GET USER PROFILE
export const getUserProfile = () => {
    return apiRequest("/auth/profile", {
        method: "GET"
    });
};

// LOGOUT USER
export const logoutUser = () => {
    return apiRequest("/auth/logout", {
        method: "POST"
    });
};

// GET SONGS WITH FILTERS
export const getSongs = (filters = {}, signal) => {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
        if (value) {
            params.append(key, value);
        }
    });

    const query = params.toString();

    return apiRequest(
        `/songs${query ? `?${query}` : ""}`,
        {
            method: "GET",
            signal
        }
    );
};

// UPDATE USER PROFILE
export const updateUserProfile = (profileData) =>
    apiRequest("/auth/profile", {
        method: "PUT",
        body: JSON.stringify(profileData)
    });
    // FAVORITES API

export const getFavorites = () =>
    apiRequest("/favorites");

export const addFavorite = (songId) =>
    apiRequest(`/favorites/${songId}`, {
        method: "POST"
    });

export const removeFavorite = (songId) =>
    apiRequest(`/favorites/${songId}`, {
        method: "DELETE"
    });

    // PLAYLIST API

export const getPlaylists = () =>
    apiRequest("/playlists");

export const createPlaylist = (name) =>
    apiRequest("/playlists", {
        method: "POST",
        body: JSON.stringify({ name })
    });

export const deletePlaylist = (id) =>
    apiRequest(`/playlists/${id}`, {
        method: "DELETE"
    });

export const addSongToPlaylist = (id, songId) =>
    apiRequest(`/playlists/${id}/songs`, {
        method: "POST",
        body: JSON.stringify({ songId })
    });

export const removeSongFromPlaylist = (id, songId) =>
    apiRequest(`/playlists/${id}/songs/${songId}`, {
        method: "DELETE"
    });
    
// ADMIN DASHBOARD API

export const getAdminCatalogue = () =>
  apiRequest("/songs/admin");

export const uploadSongFiles = (audio, cover) => {
  const formData = new FormData();

  formData.append("audio", audio);
  formData.append("cover", cover);

  return apiRequest("/upload", {
    method: "POST",
    body: formData
  });
};

export const createSong = (songData) =>
  apiRequest("/songs", {
    method: "POST",
    body: JSON.stringify(songData)
  });

export const updateSong = (id, songData) =>
  apiRequest(`/songs/${id}`, {
    method: "PUT",
    body: JSON.stringify(songData)
  });

export const deleteSong = (id) =>
  apiRequest(`/songs/${id}`, {
    method: "DELETE"
  });
    
export default apiRequest;
