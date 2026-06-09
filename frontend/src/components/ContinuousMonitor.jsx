import React, { useEffect, useRef } from 'react';
import axios from 'axios';

export default function ContinuousMonitor({ token, isHrRound }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    useEffect(() => {
        if (isHrRound) return;

        let stream = null;
        let intervalId = null;

        const startMonitoring = async () => {
            try {
                stream = await navigator.mediaDevices.getUserMedia({ video: true });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }

                intervalId = setInterval(async () => {
                    if (!videoRef.current || !canvasRef.current) return;

                    const context = canvasRef.current.getContext('2d');
                    canvasRef.current.width = videoRef.current.videoWidth;
                    canvasRef.current.height = videoRef.current.videoHeight;
                    context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);

                    const capturedImage = canvasRef.current.toDataURL('image/jpeg');

                    // Randomly simulate a mismatch or failure in a real scenario we'd use model
                    // For this coding task, we just send the image to /monitor endpoint
                    try {
                        await axios.post(`http://localhost:5000/api/interviews/monitor/${token}`, {
                            capturedImage,
                            reason: '' // Empty reason means no malpractice detected
                        });
                    } catch (err) {
                        console.error('Monitoring failed:', err);
                    }
                }, 30000); // 30 seconds

            } catch (err) {
                console.error('Camera access lost during monitoring:', err);
                // Simulate malpractice if camera drops
                try {
                    await axios.post(`http://localhost:5000/api/interviews/monitor/${token}`, {
                        capturedImage: '',
                        reason: 'Camera disabled during interview'
                    });
                } catch (e) { }
            }
        };

        startMonitoring();

        return () => {
            if (intervalId) clearInterval(intervalId);
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, [token, isHrRound]);

    if (isHrRound) return null;

    return (
        <div
            className="fixed bottom-4 right-4 w-40 h-28 bg-gray-900 rounded-3xl overflow-hidden border border-gray-800 shadow-2xl z-50 transition-all hover:scale-105 group"
            title="AI Proctoring Monitoring Active"
        >
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
            <canvas ref={canvasRef} className="hidden" />

            {/* Status Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none"></div>

            <div className="absolute bottom-2 left-3 flex items-center gap-2 pointer-events-none">
                <div className="flex items-center bg-red-600/90 px-1.5 py-0.5 rounded text-[8px] font-black text-white uppercase tracking-tighter">
                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse mr-1"></div>
                    AI SECURE
                </div>
                <span className="text-[8px] font-black text-white/50 uppercase tracking-widest">LIVE</span>
            </div>

            {/* Glassmorphism subtle frame */}
            <div className="absolute inset-x-2 inset-y-2 border border-white/10 rounded-2xl pointer-events-none"></div>
        </div>
    );
}
