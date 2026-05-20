import { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Mic, MicOff, PhoneOff, Users } from 'lucide-react';
import Peer from 'peerjs';

export default function VirtualClassroom() {
  const [peerId, setPeerId] = useState<string>('');
  const [remotePeerId, setRemotePeerId] = useState<string>('');
  const [isConnected, setIsConnected] = useState(false);
  
  const peerInstance = useRef<Peer | null>(null);
  const currentUserVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    const peer = new Peer();
    
    peer.on('open', (id) => {
      setPeerId(id);
    });

    peer.on('call', (call) => {
      // Answer incoming call with local stream
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then((mediaStream) => {
          setLocalStream(mediaStream);
          if (currentUserVideoRef.current) {
            currentUserVideoRef.current.srcObject = mediaStream;
          }
          call.answer(mediaStream);
          
          call.on('stream', (remoteStream) => {
            if (remoteVideoRef.current) {
              remoteVideoRef.current.srcObject = remoteStream;
            }
            setIsConnected(true);
          });
        });
    });

    peerInstance.current = peer;

    // Start local camera
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then((stream) => {
        setLocalStream(stream);
        if (currentUserVideoRef.current) {
          currentUserVideoRef.current.srcObject = stream;
        }
      });

    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
      peer.destroy();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const callPeer = (id: string) => {
    if (!localStream) return;
    
    const call = peerInstance.current?.call(id, localStream);
    
    call?.on('stream', (remoteStream) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remoteStream;
      }
      setIsConnected(true);
    });
  };

  const toggleVideo = () => {
    if (localStream) {
      localStream.getVideoTracks()[0].enabled = !isVideoOn;
      setIsVideoOn(!isVideoOn);
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      localStream.getAudioTracks()[0].enabled = !isAudioOn;
      setIsAudioOn(!isAudioOn);
    }
  };

  return (
    <div className="animate-slide-up" style={{ paddingTop: '2rem' }}>
      <h1 className="text-gradient" style={{ marginBottom: '1rem' }}>Virtual Classroom</h1>
      
      <div className="glass-pane card" style={{ marginBottom: '2rem' }}>
        <p><strong>Your Classroom ID:</strong> <span className="badge">{peerId || 'Generating...'}</span></p>
        <p className="text-secondary" style={{ fontSize: '0.875rem' }}>Share this ID with students to let them join your classroom.</p>
        
        {!isConnected && (
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
            <input 
              type="text" 
              placeholder="Enter ID to join..." 
              value={remotePeerId}
              onChange={e => setRemotePeerId(e.target.value)}
              style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: 'white' }}
            />
            <button onClick={() => callPeer(remotePeerId)}>Join Classroom</button>
          </div>
        )}
      </div>

      <div className="grid-cols-2" style={{ gap: '1rem' }}>
        <div className="glass-pane card" style={{ padding: '1rem', position: 'relative' }}>
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Users size={20} /> You</h3>
          <video 
            ref={currentUserVideoRef} 
            autoPlay 
            playsInline
            muted
            style={{ width: '100%', borderRadius: '12px', background: '#000', minHeight: '300px', objectFit: 'cover' }} 
          />
          
          <div style={{ position: 'absolute', bottom: '2rem', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '1rem' }}>
            <button className="outline" onClick={toggleAudio} style={{ padding: '12px', borderRadius: '50%', background: 'rgba(0,0,0,0.5)' }}>
              {isAudioOn ? <Mic size={20} /> : <MicOff size={20} color="#f87171" />}
            </button>
            <button className="outline" onClick={toggleVideo} style={{ padding: '12px', borderRadius: '50%', background: 'rgba(0,0,0,0.5)' }}>
              {isVideoOn ? <Camera size={20} /> : <CameraOff size={20} color="#f87171" />}
            </button>
            {isConnected && (
              <button style={{ padding: '12px', borderRadius: '50%', background: '#ef4444' }} onClick={() => window.location.reload()}>
                <PhoneOff size={20} />
              </button>
            )}
          </div>
        </div>

        {isConnected && (
          <div className="glass-pane card animate-fade-in" style={{ padding: '1rem' }}>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Users size={20} /> Remote</h3>
            <video 
              ref={remoteVideoRef} 
              autoPlay 
              playsInline
              style={{ width: '100%', borderRadius: '12px', background: '#000', minHeight: '300px', objectFit: 'cover' }} 
            />
          </div>
        )}
      </div>
    </div>
  );
}
