import { MfeBus } from "./mfe_bus/MfeBus.js";

const main = async () => {
  const mfeBus = new MfeBus({
    iframe: document.querySelector("iframe"),
    target: window.location.origin,
    onMessage: (message, sand) => {
      switch (message.type) {
        case "getToken":
          sand({ type: "token", payload: { token: crypto.randomUUID() } });
          break;
        default:
          break;
      }
    },
  });

  const sandPing = () =>
    mfeBus.awaitedMessageRequest({
      sendType: "ping",
      onType: "pong",
      getPayload: () => Promise.resolve({ test: "from host" }),
    });

  const pongResponse = await sandPing();
  console.log("[host] pongResponse", pongResponse);
};

// Служебная функция дожидается пока iframe загрузится
document.addEventListener("DOMContentLoaded", () => {
  const iframe = document.querySelector("iframe");

  iframe.addEventListener("load", () => {
    main();
  });
});
