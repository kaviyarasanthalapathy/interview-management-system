import React, { useState, useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const AdminRoute = () => {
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
        return <div>Loading...</div>; // Or a better spinner
    }

    // Check if user exists and user role is admin
    console.log('AdminRoute Check - User:', user);
    if (!user || user.role !== 'admin') {
        console.warn('AdminRoute: Access denied. User:', user);
        if (user?.role === 'company') return <Navigate to="/company-dashboard" replace />;
        if (user?.role === 'user') return <Navigate to="/dashboard" replace />;
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default AdminRoute;
