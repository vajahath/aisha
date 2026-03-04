(() => {
    const vib =
      window.navigator && window.navigator.vibrate
        ? () => {
            window.navigator.vibrate(6);
          }
        : () => {};
    document.getElementById("support")?.addEventListener("click", () => {
      vib();
    });
  })();
