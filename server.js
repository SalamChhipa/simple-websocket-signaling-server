// // server.js
// const express = require("express");
// const http = require("http");
// const { Server } = require("socket.io");

// const app = express();
// const server = http.createServer(app);

// // Allow CORS from local clients (adjust origin in production)
// const io = new Server(server, {
//   cors: {
//     origin: "*", // during dev only; for production set exact origin(s)
//     methods: ["GET", "POST"]
//   }
// });

// const PORT = process.env.PORT || 3000;

// // Optional: simple root route
// app.get("/", (req, res) => res.send("Signaling server is running"));

// io.on("connection", (socket) => {
//   console.log("Socket connected:", socket.id);

//   // Tell the client its ID
//   socket.emit("connected", socket.id);

//   // Listen for signaling messages from clients
//   // Payloads expected from client: { to: <socketId>, data: { type: "offer"/"answer"/"ice", ... }, ... }
//   socket.on("signal", (payload) => {
//     try {
//       const { to, data } = payload;
//       if (!to) {
//         console.warn("Signal received without 'to' - ignoring");
//         return;
//       }
//       // forward to target if connected
//       const targetSocket = io.sockets.sockets.get(to);
//       if (targetSocket) {
//         // include who it's from
//         targetSocket.emit("signal", { from: socket.id, ...data });
//       } else {
//         // optionally notify sender that target not found
//         socket.emit("signal-error", { message: "Target socket not connected", to });
//       }
//     } catch (err) {
//       console.error("Error handling signal:", err);
//     }
//   });

//   socket.on("disconnect", (reason) => {
//     console.log("Socket disconnected:", socket.id, "reason:", reason);
//     // broadcast optional: notify others this id disconnected
//     io.emit("peer-disconnected", { id: socket.id });
//   });
// });

// server.listen(PORT, () => {
//   console.log(`Signaling server listening on port ${PORT}`);
// });
// server.js
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

let users = {}; // store all connected users

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Step 1 — send user its ID
  socket.emit("connected", socket.id);

  // Step 2 — add to users list
  users[socket.id] = true;
  io.emit("users", Object.keys(users));   // send list to everyone

  // Step 3 — signaling forward
  socket.on("signal", ({ to, data }) => {
    io.to(to).emit("signal", { from: socket.id, ...data });
  });

  // Step 4 — handle disconnect
  socket.on("disconnect", () => {
    delete users[socket.id];
    io.emit("users", Object.keys(users));
    console.log("User disconnected:", socket.id);
  });
});

server.listen(3000, () => console.log("Server running on 3000"));
