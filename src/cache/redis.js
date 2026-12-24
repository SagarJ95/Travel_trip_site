import { createClient } from "redis";

const redisConnection = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",

  socket: {
    connectTimeout: 10000,

    reconnectStrategy: (retries) => {
      if (retries > 5) {
        return new Error("Redis retry limit exceeded");
      }

      return Math.min(retries * 1000, 5000);
    },
  },
});

redisConnection.on("connect", () => {
  console.log("Redis connecting...");
});

redisConnection.on("ready", () => {
  console.log("Redis Connected Successfully");
});

redisConnection.on("error", (err) => {
  console.error("Redis Error:", err.message);
});

await redisConnection.connect();

export default redisConnection;