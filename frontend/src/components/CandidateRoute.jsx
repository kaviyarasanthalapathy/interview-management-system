import React, { useState, useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const CandidateRoute = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    // Check if user exists and user role is 'user' (Candidate)
    if (!user || user.role !== 'user') {
        console.warn('CandidateRoute: Access denied. User:', user);

        // Smarter redirection
        if (user?.role === 'company') return <Navigate to="/company-dashboard" replace />;
        if (user?.role === 'admin') return <Navigate to="/admin" replace />;

        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default CandidateRoute;
