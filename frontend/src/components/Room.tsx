import React, { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { io, Socket } from 'socket.io-client';

const URL = "http://localhost:3000";
const Room = ({ name, localAudioTrack, localVideoTrack }: { name: String, localAudioTrack: MediaStreamTrack | null, localVideoTrack: MediaStreamTrack | null }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [socket, setSocket] = useState<null | Socket>(null);
  const [lobby, setLobby] = useState(true);
  const [sendingPc, setSendingPc] = useState<RTCPeerConnection | null>(null)
  const [receivingPc, setReceivingPc] = useState<RTCPeerConnection | null>(null)
  const [remoteVideoTrack, setRemoteVideoTrack] = useState<MediaStreamTrack | null>(null);
  const [remoteAudioTrack, setRemoteAudioTrack] = useState<MediaStreamTrack | null>(null);
  const [remoteMediaStream, setRemoteMediaStream] = useState<MediaStream | null>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const socket = io(URL);
    socket.on('send-offer', async ({ roomId }) => {
      alert("send offer please")
      setLobby(false);

      const pc = new RTCPeerConnection();
      setSendingPc(pc);
      if (localAudioTrack) {
        pc.addTrack(localAudioTrack);
      }
      if (localVideoTrack) {
        pc.addTrack(localVideoTrack);
      }
    console.log("📊 Senders:", pc.getSenders());

      pc.onicecandidate = async (event) => {
        console.log("New Ice Candidates", event.candidate);
        if (event.candidate) {
          socket.emit("ice-candidate", {
            candidate: event.candidate,
            roomId,
            type: "sender"
          });
        }
      }
      pc.onnegotiationneeded = async () => {
        const sdp = await pc.createOffer();
        await pc.setLocalDescription(sdp)
        socket.emit("offer", {
          sdp,
          roomId
        })
      }
    });
    socket.on("offer", async ({ roomId, sdp: remoteSdp }) => {
      alert("send answer please")
      setLobby(false);
      const pc = new RTCPeerConnection();
      await pc.setRemoteDescription(remoteSdp)
      const sdp = await pc.createAnswer();
      await pc.setLocalDescription(sdp);
      const stream = new MediaStream();
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream;
      }
      setRemoteMediaStream(stream);
      setReceivingPc(pc);

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit("ice-candidate", {
            candidate: event.candidate,
            roomId,
            type: "receiver"
          });
        }
      };

      // pc.ontrack = (event) => {
      //   console.log("Inside on track...")
      //   const {track} = event;
      //   if (track.kind == "audio") {
      //     console.log("audio hi")
      //     //@ts-ignore
      //     remoteVideoRef.current?.srcObject?.addTrack(track)
      //   } else {
      //     console.log("video hi")
      //     //@ts-ignore
      //     remoteVideoRef.current?.srcObject?.addTrack(track)
      //   }
      //   remoteVideoRef.current?.play()
      // }

      setTimeout(()=>{
        const track1 = pc.getTransceivers()[0].receiver.track
        const track2 = pc.getTransceivers()[1].receiver.track

        //@ts-ignore
        remoteVideoRef.current?.srcObject?.addTrack(track1)
        //@ts-ignore
        remoteVideoRef.current?.srcObject?.addTrack(track2)

        remoteVideoRef.current?.play();
      }, 3000)
      
      socket.emit("answer", {
        sdp,
        roomId
      })
    })
    socket.on("answer", ({ roomId, sdp: remoteSdp }) => {
      alert("Connection done");
      setLobby(false);
      console.log("remotesdp", remoteSdp)
      setSendingPc(pc => {
        pc?.setRemoteDescription(remoteSdp)
        return pc;
      })
    })
    socket.on("ice-candidate", async ({ candidate, type }) => {
      console.log("ice-candidate answer", candidate);
      if (type == "sender") {
        setReceivingPc(pc => {
          pc?.addIceCandidate(candidate)
          return pc;
        }
        )
      } else {
        setSendingPc(pc => {
          pc?.addIceCandidate(candidate)
          return pc;
        }
        )
      }
    })
    socket.on("lobby", () => {
      setLobby(true);
    })
  }, [name])

  useEffect(() => {
    if (localVideoRef.current) {
      if (localVideoTrack) {
        localVideoRef.current.srcObject = new MediaStream([localVideoTrack]);
        localVideoRef.current.play();
      }
    }
  }, [localVideoRef])

  return (
    <div>
      hi{name}
      <video autoPlay width={400} height={400} ref={localVideoRef} />
      {lobby ? "Waiting to connect you to someone" : null}
      <video autoPlay width={500} height={500} ref={remoteVideoRef} />
    </div>
  )
}

export default Room