let GLOBAL_ROOM_ID = 1;
export class RoomManager {
    rooms;
    constructor() {
        this.rooms = new Map();
    }
    createRoom(user1, user2) {
        const roomId = this.generate().toString();
        this.rooms.set(roomId.toString(), {
            user1,
            user2
        });
        user1?.socket.emit("send-offer", {
            roomId
        });
        user2?.socket.emit("send-offer", {
            roomId
        });
    }
    onOffer(roomId, sdp, senderSocketId) {
        console.log("hey Inside onOffer");
        const room = this.rooms.get(roomId);
        if (!room) {
            return;
        }
        const receivingUser = room.user1.socket.id === senderSocketId ? room.user2 : room.user1;
        receivingUser?.socket.emit("offer", {
            sdp,
            roomId
        });
    }
    onAnswer(roomId, sdp, senderSocketId) {
        const room = this.rooms.get(roomId);
        if (!room) {
            return;
        }
        const receivingUser = room.user1.socket.id === senderSocketId ? room.user2 : room.user1;
        receivingUser?.socket.emit("answer", {
            sdp,
            roomId
        });
        console.log("sdp-onAnswer-rm", sdp);
    }
    iceCandidate(candidate, roomId, senderSocketId, type) {
        const room = this.rooms.get(roomId);
        console.log("ice-candidate roomManager", candidate);
        if (!room) {
            return;
        }
        const receivingUser = room.user1.socket.id === senderSocketId ? room.user2 : room.user1;
        receivingUser.socket.emit("ice-candidate", ({ candidate, type }));
    }
    generate() {
        return GLOBAL_ROOM_ID++;
    }
}
//# sourceMappingURL=RoomManager.js.map