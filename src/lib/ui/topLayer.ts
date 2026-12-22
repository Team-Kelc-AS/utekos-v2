let displayTransitionSupported: boolean | undefined;

export function canTransitionDisplay() {
  if (displayTransitionSupported !== undefined) return displayTransitionSupported;
  if (
    typeof window === "undefined" ||
    !window.CSS?.supports?.("transition-behavior", "allow-discrete") ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  const initialDisplay = getComputedStyle(probe).display;
  probe.style.display = "none";
  displayTransitionSupported =
    initialDisplay === "block" && getComputedStyle(probe).display === "block";
  probe.remove();
  return displayTransitionSupported;
}

export function supportsTopLayerExit() {
  return (
    typeof window !== "undefined" &&
    window.CSS?.supports?.("overlay", "auto") === true &&
    canTransitionDisplay()
  );
}

export async function closeTopLayer(dialog: HTMLDialogElement) {
  if (!supportsTopLayerExit()) {
    dialog.setAttribute("data-closing", "");
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((animation) => animation.finished)),
        new Promise((resolve) => setTimeout(resolve, 380)),
      ]);
    }
    if (!dialog.hasAttribute("data-closing")) return;
    dialog.removeAttribute("data-closing");
  }
  if (dialog.open) dialog.close();
}
