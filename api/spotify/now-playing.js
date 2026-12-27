const {
    setCorsHeaders,
    spotifyRequest,
    transformTrack
} = require("../_lib/spotify");

module.exports = async function nowPlaying(request, response) {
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
        const spotifyResponse = await spotifyRequest("/me/player/currently-playing");

        if (spotifyResponse.status === 204) {
            response.status(200).json({ isPlaying: false });
            return;
        }

        if (!spotifyResponse.ok) {
            throw new Error(`Spotify now-playing API returned ${spotifyResponse.status}`);
        }

        const data = await spotifyResponse.json();
        const track = transformTrack(data.item, Boolean(data.is_playing));

        response.status(200).json(track || { isPlaying: false });
    } catch (error) {
        console.error("Failed to load Spotify now-playing track:", error);
        response.status(500).json({ error: "Unable to load Spotify track" });
    }
};
