import React, { useState, useEffect, useRef } from 'react';
import {
    X,
    Send,
    User,
    Mail,
    Phone,
    FileText,
    CheckCircle,
    Briefcase,
    GraduationCap,
    Upload
} from 'lucide-react';

import axios from '../utils/axiosInstance';

const ApplicationForm = ({
    isOpen,
    onClose,
    job,
    resume,
    onApplicationSuccess
}) => {

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        education: '',
        graduationYear: '',
        experience: '',
        skills: '',
        coverLetter: ''
    });

    const [photo, setPhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    // NEW STATES
    const [showUploadOptions, setShowUploadOptions] = useState(false);
    const [showCameraModal, setShowCameraModal] = useState(false);
    const [stream, setStream] = useState(null);

    // PHOTO CONFIRM
    const [photoConfirmed, setPhotoConfirmed] = useState(false);

    // REFS
    const galleryInputRef = useRef(null);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    useEffect(() => {

        if (resume && resume.analysisResults) {

            setFormData(prev => ({
                ...prev,

                name:
                    resume.analysisResults.name === 'not found'
                        ? ''
                        : (resume.analysisResults.name || ''),

                email:
                    resume.analysisResults.email === 'not found'
                        ? ''
                        : (resume.analysisResults.email || ''),

                phone:
                    resume.analysisResults.phone === 'not found'
                        ? ''
                        : (resume.analysisResults.phone || ''),

                education:
                    resume.analysisResults.highestDegree === 'not found'
                        ? ''
                        : (resume.analysisResults.highestDegree || ''),

                graduationYear:
                    resume.analysisResults.passoutYear === 'not found'
                        ? ''
                        : (resume.analysisResults.passoutYear || '').toString(),

                experience:
                    resume.analysisResults.experience || '0',

                skills:
                    Array.isArray(resume.analysisResults.normalizedSkills)
                        ? resume.analysisResults.normalizedSkills.join(', ')
                        : (
                            Array.isArray(resume.analysisResults.skills)
                                ? resume.analysisResults.skills.join(', ')
                                : ''
                        )
            }));

        } else {

            const userStr = localStorage.getItem('user');

            if (userStr) {

                const user = JSON.parse(userStr);

                setFormData(prev => ({
                    ...prev,
                    name: user.name || '',
                    email: user.email || ''
                }));
            }
        }

    }, [resume, isOpen]);

    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // PHOTO CHANGE
    const handlePhotoChange = (e) => {

        const file = e.target.files[0];

        if (file) {

            setPhoto(file);
            setPhotoPreview(URL.createObjectURL(file));
        }
    };

    // OPEN OPTIONS MODAL
    const handleUploadClick = () => {
        setShowUploadOptions(true);
    };

    // OPEN CAMERA
    const openCamera = async () => {

        try {

            setShowUploadOptions(false);
            setShowCameraModal(true);

            const mediaStream =
                await navigator.mediaDevices.getUserMedia({
                    video: true
                });

            setStream(mediaStream);

            setTimeout(() => {

                if (videoRef.current) {
                    videoRef.current.srcObject = mediaStream;
                }

            }, 100);

        } catch (err) {

            console.error(err);
            alert("Unable to access camera");
        }
    };

    // OPEN GALLERY
    const openGallery = () => {

        setShowUploadOptions(false);

        if (galleryInputRef.current) {
            galleryInputRef.current.click();
        }
    };

    // CAPTURE PHOTO
    const capturePhoto = () => {

        const canvas = canvasRef.current;
        const video = videoRef.current;

        const context = canvas.getContext('2d');

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        context.drawImage(video, 0, 0);

        canvas.toBlob((blob) => {

            const file = new File(
                [blob],
                "captured-photo.png",
                { type: "image/png" }
            );

            setPhoto(file);

            const imageUrl = URL.createObjectURL(blob);

            setPhotoPreview(imageUrl);

            // STOP CAMERA
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }

            setShowCameraModal(false);

        }, 'image/png');
    };

    // CLOSE CAMERA
    const closeCamera = () => {

        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }

        setShowCameraModal(false);
    };

    // SUBMIT
    const handleSubmit = async (e) => {

        e.preventDefault();

        setLoading(true);
        setError('');

        if (!photo) {

            setError('Profile photo is required.');

            setLoading(false);

            return;
        }

        try {

            const data = new FormData();

            data.append('jobId', job._id);

            if (resume?._id) {
                data.append('resumeId', resume._id);
            }

            data.append('name', formData.name);
            data.append('email', formData.email);
            data.append('phone', formData.phone);
            data.append('education', formData.education);
            data.append('graduationYear', formData.graduationYear);
            data.append('experience', formData.experience);
            data.append('skills', formData.skills);
            data.append('coverLetter', formData.coverLetter);

            data.append('photo', photo);

            await axios.post(
                '/applications/apply',
                data
            );

            setSuccess(true);

            setTimeout(() => {

                setSuccess(false);

                onClose();

                if (onApplicationSuccess) {
                    onApplicationSuccess();
                }

            }, 2000);

        } catch (err) {

            console.error(err);

            setError(
                err.response?.data?.msg ||
                err.message ||
                'Failed to submit application'
            );

        } finally {

            setLoading(false);
        }
    };

    if (!isOpen || !job) return null;

    return (

        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">

            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative">

                {/* SUCCESS */}
                {success && (

                    <div className="absolute inset-0 bg-white z-50 flex flex-col items-center justify-center">

                        <div className="h-20 w-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
                            <CheckCircle className="h-10 w-10" />
                        </div>

                        <h2 className="text-3xl font-black">
                            Application Sent Successfully!
                        </h2>

                    </div>
                )}

                {/* HEADER */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white flex justify-between items-center sticky top-0 z-10">

                    <div>
                        <h2 className="text-xl font-black flex items-center">
                            <Briefcase className="h-5 w-5 mr-2" />
                            Apply for {job.title}
                        </h2>

                        <p className="text-blue-100 text-sm font-medium">
                            {job.company} • {job.location}
                        </p>
                    </div>

                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/20 rounded-xl"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* UPLOAD OPTIONS MODAL */}
                {showUploadOptions && (

                    <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">

                        <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl">

                            <h3 className="text-2xl font-black text-center mb-6">
                                Select Upload Option
                            </h3>

                            <div className="space-y-4">

                                <button
                                    type="button"
                                    onClick={openCamera}
                                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold"
                                >
                                    Open Camera
                                </button>

                                <button
                                    type="button"
                                    onClick={openGallery}
                                    className="w-full py-4 rounded-2xl bg-gray-100 text-gray-900 font-bold"
                                >
                                    Open Gallery
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setShowUploadOptions(false)}
                                    className="w-full py-3 rounded-2xl border border-gray-300"
                                >
                                    Cancel
                                </button>

                            </div>
                        </div>
                    </div>
                )}

                {/* CAMERA MODAL */}
                {showCameraModal && (

                    <div className="fixed inset-0 z-[120] bg-black/70 flex items-center justify-center p-4">

                        <div className="bg-white rounded-3xl p-6 w-full max-w-lg">

                            <h2 className="text-2xl font-black text-center mb-6">
                                Capture Photo
                            </h2>

                            <div className="overflow-hidden rounded-2xl border">

                                <video
                                    ref={videoRef}
                                    autoPlay
                                    playsInline
                                    className="w-full h-[350px] object-cover bg-black"
                                />
                            </div>

                            <canvas
                                ref={canvasRef}
                                className="hidden"
                            />

                            <div className="flex gap-4 mt-6">

                                <button
                                    type="button"
                                    onClick={capturePhoto}
                                    className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold"
                                >
                                    Capture
                                </button>

                                <button
                                    type="button"
                                    onClick={closeCamera}
                                    className="flex-1 py-4 rounded-2xl bg-gray-200 text-gray-800 font-bold"
                                >
                                    Cancel
                                </button>

                            </div>
                        </div>
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="p-8 space-y-6"
                >

                    {/* PHOTO */}
                    <div className="flex flex-col items-center justify-center mb-6">

                        <div className="relative">

                            <div className="h-28 w-28 rounded-full border-4 border-white shadow-lg overflow-hidden flex items-center justify-center bg-gray-100">

                                {photoPreview ? (

                                    <img
                                        src={photoPreview}
                                        alt="Preview"
                                        className="h-full w-full object-cover"
                                    />

                                ) : (

                                    <User className="h-12 w-12 text-gray-300" />
                                )}
                            </div>

                            {!photoConfirmed && (
                                <button
                                    type="button"
                                    onClick={handleUploadClick}
                                    className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full shadow-md hover:bg-blue-700"
                                >
                                    <Upload className="h-4 w-4" />
                                </button>
                            )}

                            {/* GALLERY INPUT */}
                            <input
                                ref={galleryInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handlePhotoChange}
                                className="hidden"
                            />
                        </div>

                        <p className="text-xs font-bold text-gray-400 mt-2 uppercase tracking-wide">
                            Upload Photo (Required)
                        </p>

                        {/* CONFIRM BUTTON */}
                        {photoPreview && !photoConfirmed && (

                            <button
                                type="button"
                                onClick={() => setPhotoConfirmed(true)}
                                className="mt-4 px-6 py-3 rounded-2xl bg-green-600 text-white font-bold hover:bg-green-700 transition-all"
                            >
                                Confirm Photo
                            </button>
                        )}
                    </div>

                    {/* SHOW FORM ONLY AFTER PHOTO CONFIRM */}
                    {!photoConfirmed ? (

                        <div className="text-center py-6">

                            <p className="text-gray-500 font-semibold">
                                Please upload and confirm your profile photo to continue.
                            </p>

                        </div>

                    ) : (

                        <>
                            {/* FULL NAME */}
                            <div className="space-y-2">

                                <label className="text-sm font-bold text-gray-700">
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="w-full px-4 py-4 rounded-2xl border border-gray-300"
                                />

                            </div>
                            {/* EMAIL */}
                            <div className="space-y-2">

                                <label className="text-sm font-bold text-gray-700">
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full px-4 py-4 rounded-2xl border border-gray-300"
                                />

                            </div>

                            {/* PHONE */}
                            <div className="space-y-2">

                                <label className="text-sm font-bold text-gray-700">
                                    Phone Number
                                </label>

                                <input
                                    type="text"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="w-full px-4 py-4 rounded-2xl border border-gray-300"
                                />

                            </div>
                            {/* EDUCATION */}
                            <div className="space-y-2">

                                <label className="text-sm font-bold text-gray-700">
                                    Education
                                </label>

                                <input
                                    type="text"
                                    name="education"
                                    value={formData.education}
                                    onChange={handleChange}
                                    className="w-full px-4 py-4 rounded-2xl border border-gray-300"
                                />

                            </div>

                            {/* GRAD YEAR */}
                            <div className="space-y-2">

                                <label className="text-sm font-bold text-gray-700">
                                    Graduation Year
                                </label>

                                <input
                                    type="text"
                                    name="graduationYear"
                                    value={formData.graduationYear}
                                    onChange={handleChange}
                                    className="w-full px-4 py-4 rounded-2xl border border-gray-300"
                                />

                            </div>

                            {/* EXPERIENCE */}
                            <div className="space-y-2">

                                <label className="text-sm font-bold text-gray-700">
                                    Professional Experience
                                </label>

                                <textarea
                                    name="experience"
                                    value={formData.experience}
                                    onChange={handleChange}
                                    rows="4"
                                    className="w-full px-4 py-4 rounded-2xl border border-gray-300"
                                />

                            </div>

                            {/* SKILLS */}
                            <div className="space-y-2">

                                <label className="text-sm font-bold text-gray-700">
                                    Skills
                                </label>

                                <textarea
                                    name="skills"
                                    value={formData.skills}
                                    onChange={handleChange}
                                    rows="3"
                                    className="w-full px-4 py-4 rounded-2xl border border-gray-300"
                                />

                            </div>
                            {/* letter */}
                            <div className="space-y-2">

                                <label className="text-sm font-bold text-gray-700">
                                    Cover Letter
                                </label>

                                <textarea
                                    name="coverLetter"
                                    value={formData.coverLetter}
                                    onChange={handleChange}
                                    rows="4"
                                    className="w-full px-4 py-4 rounded-2xl border border-gray-300"
                                />

                            </div>

                            {/* SUBMIT */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black text-lg"
                            >
                                {loading ? 'Submitting...' : 'Submit Application'}
                            </button>
                        </>
                    )}

                </form>
            </div>
        </div>
    );
};

export default ApplicationForm;