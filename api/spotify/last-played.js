const {
    setCorsHeaders,
    spotifyRequest,
    transformTrack
} = require("../_lib/spotify");

module.exports = async function lastPlayed(request, response) {
    setCorsHeaders(response);

    if (request.method === "OPTIONS") {
        response.status(204).end();
        return;
    }

    if (request.method !== "GET") {
        response.status(405).json({ error: "Method not allowed" });
        return;
    }

    try {
        const spotifyResponse = await spotifyRequest(
            "/me/player/recently-played?limit=1"
        );

        if (!spotifyResponse.ok) {
            throw new Error(`Spotify recently-played API returned ${spotifyResponse.status}`);
        }

        const data = await spotifyResponse.json();
        const latest = data.items?.[0];
        const track = transformTrack(latest?.track, false, latest?.played_at);

        response.status(200).json(track || {
            title: "No recent track",
            artist: "Spotify",
            album: "",
            albumCover: "",
            songUrl: "https://open.spotify.com",
            isPlaying: false,
            playedAt: null
        });
    } catch (error) {
        console.error("Failed to load Spotify last-played track:", error);
        response.status(500).json({ error: "Unable to load Spotify track" });
    }
};
