import type { Socket } from "socket.io";
import { RoomManager } from "./RoomManager.js";

export interface User {
    socket: Socket,
    name: string
}
export class UserManager{
    private users: User[];
    private queue: string[];
    private roomManager: RoomManager;
    constructor(){
        this.users = [];
        this.queue = [];
        this.roomManager = new RoomManager();
    }
    addUser(name: string, socket: Socket){
        this.users.push({
            name,
            socket
        })
        this.queue.push(socket.id);
        socket.send("lobby");
        this.clearQueue();
        this.initHandlers(socket);
    }
    clearQueue(){
        console.log("Inside clear queue")
        console.log(this.queue.length)
        if(this.queue.length < 2){
            return;
        }
        console.log("Inside clear queues 2 users", this.queue.length)
        const poppedId1 = this.queue.pop();
        const poppedId2 = this.queue.pop();
        const user1 = this.users.find(x => x.socket.id === poppedId1);
        const user2 = this.users.find(x => x.socket.id === poppedId2);
        if(!user1 || !user2){
            return;
        }
        const room = this.roomManager.createRoom(user1, user2);
        this.clearQueue();
    }
    removeUser(socketId: string){
        this.users = this.users.filter(x => x.socket.id !== socketId);
        this.queue = this.queue.filter(x => x !== socketId);
    }
    initHandlers(socket: Socket){
        //sdp -> session description protocol
        socket.on("offer", ({sdp, roomId})=>{
            console.log("hey inside on offer in user manager")
            this.roomManager.onOffer(roomId, sdp, socket.id)
        })
        socket.on("answer", ({sdp, roomId})=>{
            console.log("hey inside on answer in user manager")
            this.roomManager.onAnswer(roomId, sdp, socket.id)
        })
        socket.on("ice-candidate", ({candidate, roomId, type})=>{
            // console.log("ice-candidate usermanager", candidate);
            this.roomManager.iceCandidate(candidate, roomId, socket.id, type)
        })
    }
}

