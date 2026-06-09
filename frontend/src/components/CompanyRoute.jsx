import React, { useState, useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const CompanyRoute = () => {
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

    // Check if user exists and user role is company
    if (!user || user.role !== 'company') {
        console.warn('CompanyRoute: Access denied. User:', user);
        if (user?.role === 'admin') return <Navigate to="/admin" replace />;
        if (user?.role === 'user') return <Navigate to="/dashboard" replace />;
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default CompanyRoute;
