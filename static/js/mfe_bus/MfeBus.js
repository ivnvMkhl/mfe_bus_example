export class MfeBus {
  static #normalizeMessage(raw) {
    if (raw == null) return null;
    if (typeof raw === "string") {
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    }
    if (typeof raw === "object") return raw;
    return null;
  }

  #targetWindow;
  #targetOrigin;

  constructor(options = {}) {
    const { iframe = null, target, onMessage } = options;

    if (iframe) {
      this.#targetWindow = iframe.contentWindow;
    } else if (typeof window !== "undefined" && window.parent !== window) {
      this.#targetWindow = window.parent;
    } else {
      this.#targetWindow = null;
    }

    this.#targetOrigin =
      target !== undefined
        ? target
        : typeof window !== "undefined"
          ? window.location.origin
          : "*";

    if (onMessage) {
      this.#on((event) => {
        const message = MfeBus.#normalizeMessage(event.data);
        if (!message) return;

        const sand = (reply) => {
          if (typeof reply === "string") {
            this.#send(reply);
            return;
          }
          const out = {
            ...reply,
            ...(message.messageId != null
              ? { messageId: message.messageId }
              : {}),
          };
          this.#send(JSON.stringify(out));
        };

        onMessage(message, sand);
      });
    }
  }

  #send(message) {
    if (!this.#targetWindow) {
      console.warn(
        "MfeBus: нет целевого окна. На хосте передайте { iframe: элемент iframe }.",
      );
      return;
    }
    this.#targetWindow.postMessage(message, this.#targetOrigin);
  }

  #on(callback) {
    window.addEventListener("message", callback);
  }

  awaitedMessageRequest = (options) => {
    return new Promise((resolve, reject) => {
      const messageId = crypto.randomUUID();
      options
        .getPayload()
        .then((payload) => {
          if (this.#targetWindow) {
            const sandMessageData = {
              type: options.sendType,
              messageId,
              payload,
            };
            this.#send(JSON.stringify(sandMessageData));
            const handlePong = (event) => {
              const onMessageData = MfeBus.#normalizeMessage(event.data);
              if (!onMessageData) return;
              if (onMessageData.messageId !== messageId) return;
              if (onMessageData.type === options.onType) {
                window.removeEventListener("message", handlePong);
                resolve(onMessageData);
              }
            };
            this.#on(handlePong);
          } else {
            reject(
              new Error("Message request called before target window is set"),
            );
          }
        })
        .catch((error) => reject(error));
    });
  };
}
