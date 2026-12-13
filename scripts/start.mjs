import { spawn } from "node:child_process";
import { app } from "../server.mjs";
app.once("listening", () => {
  if (process.platform === "win32")
    spawn(
      "rundll32.exe",
      ["url.dll,FileProtocolHandler", "http://127.0.0.1:" + app.address().port],
      { stdio: "ignore", windowsHide: true },
    ).unref();
});
