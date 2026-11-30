export type StoryResizeMessage = {
  context: "iframe.resize";
  width: number;
  height: number;
  href: string;
  src: string;
};

export type StoryResizeReceiverOptions = {
  root?: ParentNode;
  selector?: string;
  minimumHeight?: number;
};

function isStoryResizeMessage(value: unknown): value is StoryResizeMessage {
  return (
    typeof value === "object" &&
    value !== null &&
    "context" in value &&
    value.context === "iframe.resize"
  );
}

function parseMessage(value: unknown): unknown {
  if (typeof value !== "string") {
    return value;
  }

  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

/**
 * Applies resize messages to matching Storybook iframes.
 *
 * The returned function removes the message listener.
 */
export function initStoryResizeReceiver({
  root = document,
  selector = "[data-storybook-iframe]",
  minimumHeight = 0,
}: StoryResizeReceiverOptions = {}) {
  const frames = Array.from(root.querySelectorAll<HTMLIFrameElement>(selector));

  const receiveStoryResize = (event: MessageEvent) => {
    const payload = parseMessage(event.data);

    if (!isStoryResizeMessage(payload)) {
      return;
    }

    const frame = frames.find(
      (candidate) => candidate.contentWindow === event.source,
    );

    if (
      !frame ||
      event.origin !== new URL(frame.src, window.location.href).origin
    ) {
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

