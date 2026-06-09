import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FileText, LogIn, UserPlus, Menu, X, LogOut, LayoutDashboard, User, ChevronDown, Settings, CreditCard, LayoutList, Calendar, XCircle } from 'lucide-react';


const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));
    const [user, setUser] = useState(localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const dropdownRef = useRef(null);
    const location = useLocation();
    const navigate = useNavigate();


    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        setIsLoggedIn(!!token);
        if (userData) {
            setUser(JSON.parse(userData));
        } else {
            setUser(null);
        }
    }, [location]);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowProfileMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setIsLoggedIn(false);
        setUser(null);
        setIsOpen(false);
        setShowProfileMenu(false);
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    const getInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    };

    if (location.pathname.startsWith('/admin')) return null;

    return (
        <nav className="fixed w-full z-50 glass-nav transition-all duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/" className="flex-shrink-0 flex items-center group">
                            <div className="bg-blue-600 p-2 rounded-lg group-hover:bg-blue-700 transition-colors">
                                <FileText className="h-6 w-6 text-white" />
                            </div>
                            <span className="ml-3 text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                                ResumeAnalyzer
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center space-x-4">
                        {isLoggedIn ? (
                            <div className="flex items-center space-x-4">
                                <Link
                                    to={user?.role === 'admin' ? '/admin' : user?.role === 'company' ? '/company-dashboard' : '/dashboard'}
                                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/dashboard') || isActive('/company-dashboard') || isActive('/admin')
                                        ? 'text-blue-600 bg-blue-50'
                                        : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                                        }`}
                                >
                                    <div className="flex items-center font-semibold">
                                        <LayoutDashboard className="h-4 w-4 mr-1.5" />
                                        Dashboard
                                    </div>
                                </Link>

                                {user?.role === 'candidate' && (
                                    <Link
                                        to="/application-tracker"
                                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/application-tracker')
                                            ? 'text-indigo-600 bg-indigo-50'
                                            : 'text-gray-600 hover:text-indigo-600 hover:bg-gray-50'
                                            }`}
                                    >
                                        <div className="flex items-center font-semibold">
                                            <LayoutList className="h-4 w-4 mr-1.5" />
                                            Tracker
                                        </div>
                                    </Link>
                                )}

                                {user?.role === 'admin' && (
                                    <Link
                                        to="/admin"
                                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/admin')
                                            ? 'text-purple-600 bg-purple-50'
                                            : 'text-gray-600 hover:text-purple-600 hover:bg-gray-50'
                                            }`}
                                    >
                                        <div className="flex items-center font-semibold">
                                            <Settings className="h-4 w-4 mr-1.5" />
                                            Admin
                                        </div>
                                    </Link>
                                )}

                                {/* Profile Dropdown */}
                                <div className="relative" ref={dropdownRef}>
                                    <button
                                        onClick={() => setShowProfileMenu(!showProfileMenu)}
                                        className="flex items-center space-x-2 p-1.5 rounded-full hover:bg-gray-100 transition-all border border-transparent hover:border-gray-200"
                                    >
                                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-blue-200">
                                            {getInitials(user?.name)}
                                        </div>
                                        <ChevronDown className={`h-4 w-4 text-gray-500 transition-transform duration-300 ${showProfileMenu ? 'rotate-180' : ''}`} />
                                    </button>

                                    {/* Dropdown Menu */}
                                    {showProfileMenu && (
                                        <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 overflow-hidden animate-fadeIn z-50">
                                            <div className="px-5 py-4 border-b border-gray-50 bg-gray-50/50">
                                                <p className="text-sm font-bold text-gray-900 truncate">{user?.name || 'User'}</p>
                                                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                                            </div>
                                            <div className="p-2 space-y-1">
                                                <button
                                                    onClick={() => {
                                                        setShowProfileMenu(false);
                                                        navigate('/profile');
                                                    }}
                                                    className="w-full flex items-center px-3 py-2.5 text-sm font-medium text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                                                >
                                                    <User className="h-4 w-4 mr-3" />
                                                    View Profile
                                                </button>
                                                <div className="my-1 border-t border-gray-50"></div>
                                                <button
                                                    onClick={handleLogout}
                                                    className="w-full flex items-center px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                                                >
                                                    <LogOut className="h-4 w-4 mr-3" />
                                                    Sign Out
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive('/login')
                                        ? 'text-blue-600 bg-blue-50'
                                        : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                                        }`}
                                >
                                    <div className="flex items-center font-semibold">
                                        <LogIn className="h-4 w-4 mr-1.5" />
                                        Login
                                    </div>
                                </Link>
                                <Link
                                    to="/register"
                                    className="bg-blue-600 text-white hover:bg-blue-700 px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-blue-200 transition-all hover:shadow-xl hover:-translate-y-0.5 flex items-center"
                                >
                                    <UserPlus className="h-4 w-4 mr-1.5" />
                                    Register
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden flex items-center">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="inline-flex items-center justify-center p-2 rounded-xl text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none transition-all"
                        >
                            {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {
                isOpen && (
                    <div className="md:hidden glass-nav border-t border-gray-100 animate-slideDown">
                        <div className="px-4 pt-4 pb-6 space-y-2">
                            {isLoggedIn ? (
                                <>
                                    <div className="flex items-center px-3 py-4 border-b border-gray-50 mb-4 bg-gray-50/50 rounded-2xl">
                                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-lg font-bold shadow-lg shadow-blue-200 mr-4">
                                            {getInitials(user?.name)}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">{user?.name || 'User'}</p>
                                            <p className="text-xs text-gray-500">{user?.email}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => {
                                            setIsOpen(false);
                                            navigate('/profile');
                                        }}
                                        className="w-full flex items-center text-gray-600 hover:text-blue-600 px-3 py-3 rounded-xl text-base font-semibold hover:bg-blue-50 transition-colors"
                                    >
                                        <User className="h-5 w-5 mr-3" />
                                        View Profile
                                    </button>
                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center text-red-600 px-3 py-3 rounded-xl text-base font-semibold hover:bg-red-50 transition-colors"
                                    >
                                        <LogOut className="h-5 w-5 mr-3" />
                                        Logout
                                    </button>
                                </>
                            ) : (
                                <div className="flex flex-col space-y-3">
                                    <Link
                                        to="/login"
                                        className="flex items-center justify-center text-gray-600 py-4 rounded-2xl text-base font-bold hover:bg-gray-50 transition-all border border-gray-100"
                                        onClick={() => setIsOpen(false)}
                                    >
                                        <LogIn className="h-5 w-5 mr-2" />
                                        Login
                                    </Link>
                                    <Link
                                        to="/register"
                                        className="flex items-center justify-center bg-blue-600 text-white py-4 rounded-2xl text-base font-bold shadow-lg shadow-blue-200 transition-all"
                                        onClick={() => setIsOpen(false)}
                                    >
                                        <UserPlus className="h-5 w-5 mr-2" />
                                        Get Started
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                )
            }


        </nav >
    );
};

export default Navbar;
