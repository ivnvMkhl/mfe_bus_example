import { MfeBus } from "./mfe_bus/MfeBus.js";

const mfeBus = new MfeBus({
  target: window.location.origin,
  onMessage: (message, sand) => {
    switch (message.type) {
      case "ping":
        sand({ type: "pong", payload: { test: "from iframe" } });
        break;
      default:
        break;
    }
  },
});

const getToken = async () => {
  const message = await mfeBus.awaitedMessageRequest({
    sendType: "getToken",
    onType: "token",
    getPayload: () => Promise.resolve({ token: "1234567890" }),
  });
  return message.payload.token;
};

setInterval(async () => {
  const token = await getToken();
  console.log("[iframe] token", token);
}, 3000);
