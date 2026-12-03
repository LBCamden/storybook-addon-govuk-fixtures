'use strict';

function isStoryResizeMessage(value) {
  return typeof value === "object" && value !== null && "context" in value && value.context === "iframe.resize";
}
function parseMessage(value) {
  if (typeof value !== "string") {
    return value;
  }
  try {
    return JSON.parse(value);
  } catch {
    return void 0;
  }
}
function initStoryResizeReceiver({
  root = document,
  selector = "[data-storybook-iframe]",
  minimumHeight = 0
} = {}) {
  const frames = Array.from(root.querySelectorAll(selector));
  const receiveStoryResize = (event) => {
    const payload = parseMessage(event.data);
    if (!isStoryResizeMessage(payload)) {
      return;
    }
    const frame = frames.find(
      (candidate) => candidate.contentWindow === event.source
    );
    if (!frame || event.origin !== new URL(frame.src, window.location.href).origin) {
      return;
    }
    const height = Number(payload.height);
    if (Number.isFinite(height) && height > 0) {
      frame.style.height = `${Math.max(height, minimumHeight)}px`;
    }
  };
  window.addEventListener("message", receiveStoryResize);
  return () => window.removeEventListener("message", receiveStoryResize);
}

exports.initStoryResizeReceiver = initStoryResizeReceiver;
