const TOKEN_URL = "https://accounts.spotify.com/api/token";

let accessTokenCache = null;

function getRequiredEnvironmentVariable(name) {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing ${name} environment variable`);
    }
    return value;
}

async function getAccessToken() {
    if (accessTokenCache && accessTokenCache.expiresAt > Date.now()) {
        return accessTokenCache.value;
    }

    const clientId = getRequiredEnvironmentVariable("SPOTIFY_CLIENT_ID");
    const clientSecret = getRequiredEnvironmentVariable("SPOTIFY_CLIENT_SECRET");
    const refreshToken = getRequiredEnvironmentVariable("SPOTIFY_REFRESH_TOKEN");
    const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

    const response = await fetch(TOKEN_URL, {
        method: "POST",
        headers: {
            Authorization: `Basic ${credentials}`,
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
            grant_type: "refresh_token",
            refresh_token: refreshToken
        })
    });

    if (!response.ok) {
        throw new Error(`Spotify token API returned ${response.status}`);
    }

    const data = await response.json();
    if (!data.access_token) {
        throw new Error("Spotify token API did not return an access token");
    }

    accessTokenCache = {
        value: data.access_token,
        expiresAt: Date.now() + (Number(data.expires_in || 3600) - 60) * 1000
    };

    return accessTokenCache.value;
}

async function spotifyRequest(path) {
    const accessToken = await getAccessToken();
    const response = await fetch(`https://api.spotify.com/v1${path}`, {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    });

    if (!response.ok) {
        const body = await response.text();
        throw new Error(
            `Spotify API returned ${response.status}: ${body || "No response body"}`
        );
    }

    return response;
}

function setCorsHeaders(response) {
    response.setHeader("Access-Control-Allow-Origin", "*");
    response.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    response.setHeader("Access-Control-Allow-Headers", "Content-Type");
    response.setHeader("Cache-Control", "no-store");
}

function transformTrack(item, isPlaying, playedAt) {
    if (!item) {
        return null;
    }

    return {
        title: item.name || "Unknown track",
        artist: item.artists?.map((artist) => artist.name).join(", ") || "Unknown artist",
        album: item.album?.name || "",
        albumCover: item.album?.images?.[0]?.url || "",
        songUrl: item.external_urls?.spotify || "https://open.spotify.com",
        isPlaying,
        playedAt: playedAt || null
    };
}

module.exports = {
    setCorsHeaders,
    spotifyRequest,
    transformTrack
};
