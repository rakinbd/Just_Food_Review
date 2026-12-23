// Ensures local MongoDB is running when MONGODB_URI targets localhost:27017.
import net from "node:net";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import { spawn } from "node:child_process";

const uri = process.env.MONGODB_URI || "";
if (!/^mongodb:\/\/(127\.0\.0\.1|localhost)(:27017)?(\/|$)/i.test(uri)) process.exit(0);

const canConnect = () =>
  new Promise((resolve) => {
    const socket = net.createConnection({ host: "127.0.0.1", port: 27017 });
    socket.once("connect", () => { socket.destroy(); resolve(true); });
    socket.once("error", () => { socket.destroy(); resolve(false); });
  });

if (await canConnect()) process.exit(0);

const mongoRoot = path.join(os.homedir(), "mongodb");
const mongod = path.join(mongoRoot, "bin", process.platform === "win32" ? "mongod.exe" : "mongod");
if (!fs.existsSync(mongod)) process.exit(0);

const dataDir = path.join(mongoRoot, "data");
fs.mkdirSync(dataDir, { recursive: true });
const child = spawn(
  mongod,
  ["--dbpath", dataDir, "--bind_ip", "127.0.0.1", "--port", "27017", "--logpath", path.join(mongoRoot, "mongod.log")],
  { detached: true, stdio: "ignore", windowsHide: true }
);
child.unref();

for (let i = 0; i < 20; i++) {
  await new Promise((r) => setTimeout(r, 250));
  if (await canConnect()) {
    console.log("Started local MongoDB on 127.0.0.1:27017.");
    process.exit(0);
  }
}
