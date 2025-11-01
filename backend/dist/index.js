import http from "http";
import { Server, Socket } from "socket.io";
import express from "express";
import { UserManager } from "./managers/UserManager.js";
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*"
    }
});
const userManager = new UserManager();
const PORT = 3000;
io.on("connection", (socket) => {
    userManager.addUser("randomName", socket);
    console.log("new user connected");
    socket.on("disconnect", () => {
        userManager.removeUser(socket.id);
    });
});
server.listen(PORT, () => console.log(`http and ws Server running on ${PORT}`));
//# sourceMappingURL=index.js.map