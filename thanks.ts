import { LikeCounter } from "@vaju/personal-like-counter";

(async function () {
  const likeCounter = new LikeCounter({
    doc: "wedding-likes",
  });

  const likeSpace = document.getElementById("live-likes");
  const likeButt = document.getElementById("like-butt");
  const feelingLoved = document.getElementById("feeling-loved");

  const vib =
    window.navigator && window.navigator.vibrate
      ? function () {
        window.navigator.vibrate(5);
      }
      : function () { };

  const handleLike = () => {
    vib();
    likeCounter.incrementLike(1);
  };

  likeButt?.addEventListener("click", handleLike);
  feelingLoved?.addEventListener("click", handleLike);

  // Subscribe to the reactive likes stream for real-time UI updates
  // (includes both optimistic local increments and remote sync)
  likeCounter.likes$.subscribe((count) => {
    if (likeSpace) {
      likeSpace.textContent = count.toString();
    }
  });

  // Wait for initialization and reveal the button
  await likeCounter.ready();
  if (likeButt) {
    likeButt.style.visibility = "visible";
  }

  // Automatic "visit" like after 2 seconds
  setTimeout(() => {
    handleLike();
  }, 2000);
})();

