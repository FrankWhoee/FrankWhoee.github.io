// Spotify player at the top of an essay, for window.spotify_url (a
// spotify:track:… URI) that Paper writes into essays/<name>.md.js from a
// "spotify_url:" marker line. The Spotify API and the .md.js load
// independently, so this waits for both; with no song the player is hidden.
// Spotify's compact player is exactly 80px tall; any taller and the extra
// space sits empty below it. Width comes from .essay-embed in essay.css.
(function () {
  let api = null;
  let essayLoaded = false;

  function start() {
    if (!essayLoaded) return;
    const box = document.querySelector(".essay-embed");
    if (!window.spotify_url) {
      if (box) box.hidden = true;
      return;
    }
    if (!api) return;
    const element = document.getElementById("embed-iframe");
    if (!element) return;
    api.createController(
      element,
      { width: "100%", height: "80", uri: window.spotify_url },
      () => {}
    );
  }

  window.onSpotifyIframeApiReady = (IFrameAPI) => {
    api = IFrameAPI;
    start();
  };
  document.addEventListener("essayloaded", () => {
    essayLoaded = true;
    start();
  });
})();
