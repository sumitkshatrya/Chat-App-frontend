import React, { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Video, VideoOff, PhoneOff, Monitor, MonitorOff } from "lucide-react";
import { useAuthStore } from "../../store/useAuthStore";

export const CallModal = ({ callData, onEndCall }) => {
  const { socket } = useAuthStore();
  const [micOn, setMicOn] = useState(true);
  const [videoOn, setVideoOn] = useState(callData?.isVideoCall ?? true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);

  useEffect(() => {
    const initWebRTC = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: callData?.isVideoCall ?? true,
          audio: true,
        });

        localStreamRef.current = stream;
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;

        // Create PeerConnection
        const pc = new RTCPeerConnection({
          iceServers: [
            { urls: "stun:stun.l.google.com:19302" },
            { urls: "stun:stun1.l.google.com:19302" },
          ],
        });
        peerConnectionRef.current = pc;

        // Add local tracks
        stream.getTracks().forEach((track) => pc.addTrack(track, stream));

        // Remote stream track handler
        pc.ontrack = (event) => {
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = event.streams[0];
          }
        };

        // ICE candidate handler
        pc.onicecandidate = (event) => {
          if (event.candidate && socket) {
            socket.emit("call:ice-candidate", {
              targetId: callData.callerId || callData.targetId,
              candidate: event.candidate,
            });
          }
        };

        // Socket listeners for WebRTC signaling
        socket?.on("call:offer", async ({ senderId, offer }) => {
          await pc.setRemoteDescription(new RTCSessionDescription(offer));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit("call:answer", { targetId: senderId, answer });
        });

        socket?.on("call:answer", async ({ answer }) => {
          await pc.setRemoteDescription(new RTCSessionDescription(answer));
        });

        socket?.on("call:ice-candidate", async ({ candidate }) => {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(candidate));
          } catch {
            console.warn("Could not apply remote ICE candidate");
          }
        });

        socket?.on("call:ended", () => {
          cleanup();
          onEndCall();
        });

        // If initiating caller, send offer
        if (callData.isCaller) {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket.emit("call:offer", { targetId: callData.targetId, offer });
        }
      } catch (err) {
        console.error("WebRTC Error:", err);
      }
    };

    if (callData) initWebRTC();

    return () => cleanup();
  }, [callData, socket]);

  const cleanup = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
    }
  };

  const toggleMic = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setMicOn(audioTrack.enabled);
      }
    }
  };

  const toggleCamera = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setVideoOn(videoTrack.enabled);
      }
    }
  };

  const toggleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const screenTrack = screenStream.getVideoTracks()[0];

        const sender = peerConnectionRef.current
          ?.getSenders()
          .find((s) => s.track.kind === "video");
        if (sender) sender.replaceTrack(screenTrack);

        if (localVideoRef.current) localVideoRef.current.srcObject = screenStream;
        setIsScreenSharing(true);

        screenTrack.onended = () => {
          setIsScreenSharing(false);
          const origVideoTrack = localStreamRef.current?.getVideoTracks()[0];
          if (sender && origVideoTrack) sender.replaceTrack(origVideoTrack);
          if (localVideoRef.current) localVideoRef.current.srcObject = localStreamRef.current;
        };
      }
    } catch (e) {
      console.error("Screen share error:", e);
    }
  };

  const handleEndCall = () => {
    if (socket && callData) {
      socket.emit("call:end", { targetId: callData.targetId || callData.callerId });
    }
    cleanup();
    onEndCall();
  };

  if (!callData) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[80vh]">
        {/* Video Grid */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 p-4 relative bg-slate-950">
          {/* Remote Video Stream */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center">
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="size-full object-cover"
            />
            <div className="absolute bottom-3 left-3 bg-slate-950/70 px-3 py-1 rounded-full text-xs text-slate-200 border border-slate-800">
              {callData.callerName || "Remote User"}
            </div>
          </div>

          {/* Local Video Stream */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center">
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="size-full object-cover"
            />
            <div className="absolute bottom-3 left-3 bg-slate-950/70 px-3 py-1 rounded-full text-xs text-slate-200 border border-slate-800">
              You
            </div>
          </div>
        </div>

        {/* Call Controls Bar */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-center gap-4">
          <button
            onClick={toggleMic}
            className={`p-3 rounded-full border cursor-pointer transition-all ${
              micOn
                ? "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"
                : "bg-rose-500/20 border-rose-500/40 text-rose-400"
            }`}
          >
            {micOn ? <Mic className="size-5" /> : <MicOff className="size-5" />}
          </button>

          <button
            onClick={toggleCamera}
            className={`p-3 rounded-full border cursor-pointer transition-all ${
              videoOn
                ? "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"
                : "bg-rose-500/20 border-rose-500/40 text-rose-400"
            }`}
          >
            {videoOn ? <Video className="size-5" /> : <VideoOff className="size-5" />}
          </button>

          <button
            onClick={toggleScreenShare}
            className={`p-3 rounded-full border cursor-pointer transition-all ${
              isScreenSharing
                ? "bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/30"
                : "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"
            }`}
            title="Share Screen"
          >
            {isScreenSharing ? <MonitorOff className="size-5" /> : <Monitor className="size-5" />}
          </button>

          <button
            onClick={handleEndCall}
            className="p-3.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/30 cursor-pointer transition-transform hover:scale-105"
            title="End Call"
          >
            <PhoneOff className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

