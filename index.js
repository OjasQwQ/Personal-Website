(() => {
    const windows = [...document.querySelectorAll(".app-window")];
    const taskButtons = [...document.querySelectorAll(".task-button")];
    const startButton = document.querySelector(".start-button");
    const startMenu = document.querySelector("#start-menu");
    const clock = document.querySelector("#clock");
    const date = document.querySelector("#date");

    if (!startButton || !startMenu || !clock || !date) return;

    let highestZ = 90;
    let focusedApp = "about";
    let drag = null;

    const appWindows = new Map(
        windows.map((windowElement) => [
            windowElement.dataset.app,
            {
                element: windowElement,
                open: !windowElement.hidden,
                minimized: false,
                maximized: false,
                previousStyle: null
            }
        ])
    );

    const taskButtonMap = new Map(
        taskButtons.map((button) => [button.dataset.app, button])
    );

    function bringToFront(appId) {
        const app = appWindows.get(appId);
        if (!app) return;

        app.element.style.zIndex = String(++highestZ);
        focusedApp = appId;
    }

    function syncTaskButton(appId) {
        const app = appWindows.get(appId);
        const button = taskButtonMap.get(appId);
        if (!app || !button) return;

        button.classList.toggle("is-open", app.open);
    }

    function restoreStyle(app) {
        if (!app.previousStyle) return;
        Object.assign(app.element.style, app.previousStyle);
        app.previousStyle = null;
    }

    function openWindow(appId) {
        const app = appWindows.get(appId);
        if (!app) return;

        app.open = true;
        app.minimized = false;
        app.element.hidden = false;
        syncTaskButton(appId);
        bringToFront(appId);
    }

    function closeWindow(appId) {
        const app = appWindows.get(appId);
        if (!app) return;

        if (app.maximized) {
            restoreStyle(app);
            app.maximized = false;
        }

        app.open = false;
        app.minimized = false;
        app.element.hidden = true;
        syncTaskButton(appId);
    }

    function minimizeWindow(appId) {
        const app = appWindows.get(appId);
        if (!app) return;

        app.open = true;
        app.minimized = true;
        app.element.hidden = true;
        syncTaskButton(appId);
    }

    function toggleMaximize(appId) {
        const app = appWindows.get(appId);
        if (!app) return;

        if (!app.maximized) {
            app.previousStyle = {
                position: app.element.style.position,
                left: app.element.style.left,
                top: app.element.style.top,
                width: app.element.style.width,
                height: app.element.style.height
            };

            Object.assign(app.element.style, {
                position: "fixed",
                left: "0",
                top: "0",
                width: "100vw",
                height: "calc(100vh - 42px)"
            });

            app.maximized = true;
        } else {
            restoreStyle(app);
            app.maximized = false;
        }

        bringToFront(appId);
    }

    function updateClock() {
        const now = new Date();

        clock.textContent = now.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

        date.textContent = now.toLocaleDateString([], {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });

        clock.dateTime = now.toISOString();
        date.dateTime = now.toISOString().slice(0, 10);
    }

    function toggleStartMenu() {
        const opening = startMenu.hidden;
        startMenu.hidden = !opening;
        startButton.setAttribute("aria-expanded", String(opening));
    }

    appWindows.forEach((app, appId) => {
        const titleBar = app.element.querySelector(".title-bar");
        if (!titleBar) return;

        app.element.addEventListener("pointerdown", () => bringToFront(appId));

        titleBar.addEventListener("pointerdown", (event) => {
            if (event.target.closest(".title-controls") || app.maximized) return;

            const rect = app.element.getBoundingClientRect();

            drag = {
                appId,
                startX: event.clientX,
                startY: event.clientY,
                left: rect.left,
                top: rect.top,
                width: rect.width
            };

            app.element.style.position = "absolute";
            app.element.style.left = `${rect.left}px`;
            app.element.style.top = `${rect.top}px`;
            titleBar.setPointerCapture(event.pointerId);
            bringToFront(appId);
        });

        titleBar.addEventListener("click", (event) => {
            if (event.detail === 2 && !event.target.closest(".title-controls")) {
                toggleMaximize(appId);
            }
        });

        titleBar.querySelectorAll("[data-action]").forEach((control) => {
            control.addEventListener("click", () => {
                const action = control.dataset.action;

                if (action === "minimize") minimizeWindow(appId);
                if (action === "maximize") toggleMaximize(appId);
                if (action === "close") closeWindow(appId);
            });
        });
    });

    document.addEventListener("pointermove", (event) => {
        if (!drag) return;

        const app = appWindows.get(drag.appId);
        if (!app) return;

        const left = drag.left + event.clientX - drag.startX;
        const top = drag.top + event.clientY - drag.startY;
        const visibleWidth = Math.min(drag.width, 80);

        app.element.style.left = `${Math.min(
            Math.max(left, visibleWidth - drag.width),
            window.innerWidth - visibleWidth
        )}px`;

        app.element.style.top = `${Math.min(
            Math.max(top, 0),
            window.innerHeight - 42 - 38
        )}px`;
    });

    document.addEventListener("pointerup", () => {
        drag = null;
    });

    document.addEventListener("pointercancel", () => {
        drag = null;
    });

    taskButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const appId = button.dataset.app;
            const app = appWindows.get(appId);
            if (!app) return;

            if (app.open && !app.minimized && focusedApp === appId) {
                minimizeWindow(appId);
            } else {
                openWindow(appId);
            }
        });
    });

    document.querySelectorAll(".start-app").forEach((button) => {
        button.addEventListener("click", () => {
            openWindow(button.dataset.app);
            startMenu.hidden = true;
            startButton.setAttribute("aria-expanded", "false");
        });
    });

    startButton.addEventListener("click", toggleStartMenu);

    document.addEventListener("pointerdown", (event) => {
        if (
            !startMenu.hidden &&
            !startMenu.contains(event.target) &&
            !startButton.contains(event.target)
        ) {
            startMenu.hidden = true;
            startButton.setAttribute("aria-expanded", "false");
        }
    });

    appWindows.forEach((app, appId) => {
        if (app.open) {
            bringToFront(appId);
        }
        syncTaskButton(appId);
    });

    updateClock();
    setInterval(updateClock, 1000);
})();




const HACKATIME_USERNAME = "OjasThakur";
const HACKATIME_PROJECT_NAMES = {
    "GothOS": "RockOS",
    "Martian Guide": "Martian_Nav",
    "Agentic AI Orchestra": "Orchestration_Framework",
    "T1D Educational Chatbot": "T1D_Bot"
};

function formatCodingTime(seconds) {
    const value = Number(seconds) || 0;
    const hours = Math.floor(value/3600);
    const minutes= Math.floor((value % 3600) / 60);

    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
}

async function loadProjectTime(projectName,element) {
    const apiProjectName = HACKATIME_PROJECT_NAMES[projectName] ?? projectName;
    const url = new URL(
        `/api/v1/users/${encodeURIComponent(HACKATIME_USERNAME)}/projects/details`,
        "https://hackatime.hackclub.com"
    );

    try {
        const response = await fetch(url);

        if(!response.ok) {
            throw new Error(`Hackatime returned ${response.status}`);
        }

        const data = await response.json();
        const project = data.projects?.find(
            item => item.name.toLowerCase() === apiProjectName.toLowerCase()
        );
        const seconds = Number(project?.total_seconds) || 0;

        element.textContent = formatCodingTime(seconds);
        element.title = `${seconds} seconds`;
        element.dataset.status = "loaded";
    } catch (error) {
        console.error(`Failed to load project time for ${projectName}:`, error);
        element.textContent = "Unavailable";
        element.dataset.status = "error";
    }
}

document.querySelectorAll("[data-project-time]").forEach(element => {
    loadProjectTime(element.dataset.projectTime, element);
});


const SPOTIFY_API_URL = "/api/spotify";

const spotifyCard = document.querySelector("#spotify-card");
const spotifyStatus = document.querySelector("#spotify-status");
const spotifyLink = document.querySelector("#spotify-link");
const spotifyCover = document.querySelector("#spotify-cover");
const spotifyCoverPlaceholder = document.querySelector("#spotify-cover-placeholder");
const spotifyTitle = document.querySelector("#spotify-title");
const spotifyArtist = document.querySelector("#spotify-artist");
const spotifyAlbum = document.querySelector("#spotify-album");

spotifyCover?.addEventListener("error", () => {
    spotifyCover.hidden = true;
    spotifyCoverPlaceholder.hidden = false;
});

function getSafeSpotifyUrl(value) {
    try {
        const url = new URL(value);
        return url.protocol === "https:"
            ? url.href
            : "https://open.spotify.com";
    } catch {
        return "https://open.spotify.com";
    }
}

async function fetchSpotifyTrack() {
    try {
        const nowPlayingResponse = await fetch(
            `${SPOTIFY_API_URL}/now-playing`,
            { cache: "no-store" }
        );

        if (nowPlayingResponse.ok) {
            const nowPlaying = await nowPlayingResponse.json();
            if (nowPlaying.isPlaying) {
                return { ...nowPlaying, isPlaying: true };
            }
        } else {
            console.warn(
                `Spotify now-playing API returned ${nowPlayingResponse.status}; using last played`
            );
        }
    } catch (error) {
        console.warn("Spotify now-playing request failed; using last played", error);
    }

    const lastPlayedResponse = await fetch(
        `${SPOTIFY_API_URL}/last-played`,
        { cache: "no-store" }
    );

    if (!lastPlayedResponse.ok) {
        throw new Error(
            `Spotify last-played API returned ${lastPlayedResponse.status}`
        );
    }

    return {
        ...(await lastPlayedResponse.json()),
        isPlaying: false
    };
}

async function loadSpotifyTrack() {
    if (
        !spotifyCard ||
        !spotifyStatus ||
        !spotifyLink ||
        !spotifyCover ||
        !spotifyCoverPlaceholder ||
        !spotifyTitle ||
        !spotifyArtist ||
        !spotifyAlbum
    ) {
        return;
    }

    try {
        const track = await fetchSpotifyTrack();

        spotifyStatus.textContent = track.isPlaying
            ? "Spotify - Currently Playing"
            :"Spotify - Last Played";
        spotifyTitle.textContent = track.title || "Unknown track";
        spotifyArtist.textContent = track.artist || "Unknown artist";
        spotifyAlbum.textContent = track.album || "";

        spotifyLink.href = getSafeSpotifyUrl(track.songUrl);
        spotifyLink.setAttribute(
            "aria-label",
            `Open ${track.title || "track"} by ${
                track.artist || "unknown artist"
            } on Spotify`
        );

        if (track.albumCover) {
            spotifyCover.src = track.albumCover;
            spotifyCover.alt = `${
                track.album || track.title || "Album"
            } cover`;
            spotifyCover.hidden = false;
            spotifyCoverPlaceholder.hidden = true;
        } else {
            spotifyCover.hidden = true;
            spotifyCoverPlaceholder.hidden = false;
        }

        spotifyCard.dataset.status = "loaded";
    } catch (error) {
        console.error("Failed to load Spotify track:", error);

        spotifyStatus.textContent = "Spotify - Unavailable";
        spotifyTitle.textContent = "Unable to load Spotify";
        spotifyArtist.textContent = "Try again shortly";
        spotifyAlbum.textContent = "";
        spotifyLink.href = "https://open.spotify.com";

        spotifyCover.hidden = true;
        spotifyCoverPlaceholder.hidden = false;
        spotifyCard.dataset.status = "error";
    }
}

loadSpotifyTrack();
setInterval(loadSpotifyTrack, 10000);
