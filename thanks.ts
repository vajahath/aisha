(function () {
  // Your web app's Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyAR4tXOMsSzLVkwy9f2qn0s9nRd8HOx5RA",
    authDomain: "mine-c47bb.firebaseapp.com",
    databaseURL: "https://mine-c47bb.firebaseio.com",
    projectId: "mine-c47bb",
    storageBucket: "mine-c47bb.appspot.com",
    messagingSenderId: "371296852237",
    appId: "1:371296852237:web:a1abe456f88c1192dc3844",
    measurementId: "G-L3ERGK557M",
  };
  // Initialize Firebase
  const firebase = (window as any).firebase;
  firebase.initializeApp(firebaseConfig);
  firebase.analytics();

  const doc = firebase
    .firestore()
    .collection("general")
    .doc("wedding-likes");

  const likeSpace = document.getElementById("live-likes");
  const likeButt = document.getElementById("like-butt");
  const feelingLoved = document.getElementById("feeling-loved");

  let remoteLikes = 0;
  let localPending = 0;

  function updateUI() {
    if (likeSpace) {
      likeSpace.textContent = (remoteLikes + localPending).toString();
    }
  }

  const vib =
    window.navigator && window.navigator.vibrate
      ? function () {
          window.navigator.vibrate(5);
        }
      : function () {};

  // Sync back to firestore
  let syncTimeout: any = null;
  const syncLikes = () => {
    if (localPending > 0) {
      const incrementValue = localPending;
      const increment = firebase.firestore.FieldValue.increment(incrementValue);
      
      // Optimistically assume success to prevent double-incrementing
      localPending = 0;
      updateUI();

      doc.update({ likes: increment }).catch((err: any) => {
        // Rollback on failure so we can try again on next debounce or exit
        localPending += incrementValue;
        updateUI();
        console.error("Failed to sync likes:", err);
      });
    }
  };

  // Debounced sync to avoid hitting Firestore on every click
  const debouncedSync = () => {
    if (syncTimeout) clearTimeout(syncTimeout);
    syncTimeout = setTimeout(syncLikes, 5000); // Sync after 5 seconds of inactivity
  };

  const handleLike = () => {
    localPending++;
    vib();
    updateUI();
    debouncedSync();
  };

  likeButt?.addEventListener("click", handleLike);
  feelingLoved?.addEventListener("click", handleLike);

  doc.onSnapshot(function (doc: any) {
    const data = doc.data();
    if (data) {
      remoteLikes = data.likes || 0;
      updateUI();
    }
    if (likeButt) likeButt.style.visibility = "visible";
  });

  // count love - automatic like for visiting
  setTimeout(function () {
    handleLike();
  }, 2000);

  // Sync back to firestore on exit (as a backup to debounced sync)
  window.addEventListener("beforeunload", syncLikes);
  window.addEventListener("pagehide", syncLikes);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      syncLikes();
    }
  });
})();
