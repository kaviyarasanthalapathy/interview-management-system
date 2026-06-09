import React, { useState, useRef, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Camera, Shield, ShieldAlert, CheckCircle, RefreshCw } from 'lucide-react';

export default function CameraVerification({ token, onVerified, isHrRound }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [status, setStatus] = useState('requesting'); // requesting, ready, verifying, success, failed
    const [stream, setStream] = useState(null);

    // Stop stream when unmounting
    useEffect(() => {
        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, [stream]);

    // Request camera access
    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
            setStream(mediaStream);
            setStatus('ready');
        } catch (err) {
            console.error('Camera access denied:', err);
            setStatus('failed');
            toast.error('Camera access is required for this interview.');
        }
    };

    useEffect(() => {
        if (!isHrRound) {
            startCamera();
        } else {
            // If HR round, skip verification
            onVerified();
        }
    }, [isHrRound]);

    const captureAndVerify = async () => {
        if (!videoRef.current || !canvasRef.current) return;
        setStatus('verifying');

        const context = canvasRef.current.getContext('2d');
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);

        const capturedImage = canvasRef.current.toDataURL('image/jpeg');

        try {
            const res = await axios.post(`http://localhost:5000/api/interviews/verify-face/${token}`, {
                capturedImage
            });

            if (res.data.verified) {
                setStatus('success');
                setTimeout(() => {
                    onVerified();
                }, 1500); // Wait 1.5s to show success message
            } else {
                setStatus('failed');
                toast.error(res.data.msg || 'Face Mismatch Detected');
            }
        } catch (err) {
            setStatus('failed');
            toast.error(err.response?.data?.msg || 'Verification failed');
        }
    };

    if (isHrRound) return null;

    if (status === 'success') {
        return (
            <div className="flex flex-col items-center justify-center p-8 bg-green-50 rounded-2xl border border-green-200 w-full max-w-md mx-auto">
                <CheckCircle className="h-16 w-16 text-green-500 mb-4 animate-bounce" />
                <h3 className="text-xl font-black text-green-900">Identity Verified</h3>
                <p className="text-sm text-green-700 mt-2 text-center">Your identity has been confirmed. Starting interview...</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center p-8 bg-white rounded-2xl shadow-sm border border-gray-100 max-w-xl mx-auto mt-8">
            <div className="flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-6 relative">
                <Shield className="h-8 w-8 text-blue-600" />
            </div>

            <h2 className="text-2xl font-black text-gray-900 mb-2">Camera Verification</h2>
            <p className="text-gray-500 text-center mb-6 text-sm">
                Before you begin, we need to verify your identity. Please ensure your face is clearly visible.
            </p>

            <div className="relative w-full aspect-video bg-gray-900 rounded-xl overflow-hidden mb-6 flex items-center justify-center shadow-inner">
                {status === 'requesting' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-800 text-gray-300">
                        <Camera className="h-8 w-8 mb-2 animate-pulse" />
                        <span className="text-sm font-bold">Requesting camera access...</span>
                    </div>
                )}

                {status === 'failed' && !stream && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-800 text-red-400">
                        <ShieldAlert className="h-8 w-8 mb-2" />
                        <span className="text-sm font-bold">Camera access denied or unavailable</span>
                        <button onClick={startCamera} className="mt-4 px-4 py-2 bg-gray-700 rounded-lg text-white hover:bg-gray-600 text-xs font-bold transition-colors">
                            Try Again
                        </button>
                    </div>
                )}

                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover ${(status === 'ready' || status === 'verifying' || status === 'failed') && stream ? 'block' : 'hidden'}`}
                />
            </div>

            {/* Hidden canvas for capturing frame */}
            <canvas ref={canvasRef} className="hidden" />

            {status === 'failed' && stream && (
                <div className="w-full bg-red-50 text-red-600 p-4 rounded-xl text-sm font-bold mb-6 flex items-center justify-center">
                    <ShieldAlert className="h-5 w-5 mr-2" />
                    Face Mismatch Detected. Please try again.
                </div>
            )}

            <button
                onClick={captureAndVerify}
                disabled={status !== 'ready' && status !== 'failed' || !stream}
                className={`w-full py-4 rounded-xl text-white font-black text-sm uppercase tracking-wider transition-all shadow-md flex items-center justify-center
                    ${(status !== 'ready' && status !== 'failed') || !stream
                        ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                        : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5'}`}
            >
                {status === 'verifying' ? (
                    <><RefreshCw className="h-5 w-5 mr-2 animate-spin" /> Verifying Identity...</>
                ) : (
                    'Verify Identity'
                )}
            </button>
            <p className="text-xs text-gray-400 mt-4 text-center px-4">
                Your camera will remain active during the interview for continuous proctoring verification.
            </p>
        </div>
    );
}
