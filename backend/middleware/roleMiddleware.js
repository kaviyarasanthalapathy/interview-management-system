const User = require('../models/User');

/**
 * Middleware to check if user is a Company
 */
exports.isCompany = async function (req, res, next) {
    try {
        const user = await User.findById(req.user.id);
        if (user && user.role === 'company') {
            req.user = user;
            next();
        } else {
            return res.status(403).json({ msg: 'Access denied: Company role required' });
        }
    } catch (err) {
        console.error('isCompany Middleware Error:', err);
        res.status(500).send('Server Error');
    }
};

/**
 * Middleware to check if user is an Admin
 */
exports.isAdmin = async function (req, res, next) {
    try {
        const user = await User.findById(req.user.id);
        if (user && user.role === 'admin') {
            req.user = user;
            next();
        } else {
            return res.status(403).json({ msg: 'Access denied: Admin role required' });
        }
    } catch (err) {
        console.error('isAdmin Middleware Error:', err);
        res.status(500).send('Server Error');
    }
};

/**
 * Middleware to check if user is a Company OR an Admin
 * Used for endpoints where either role can act (e.g. edit / delete job)
 */
exports.isCompanyOrAdmin = async function (req, res, next) {
    try {
        const user = await User.findById(req.user.id);
        if (user && (user.role === 'company' || user.role === 'admin')) {
            req.user = user; // Attach full user object (including role)
            next();
        } else {
            return res.status(403).json({ msg: 'Access denied: Company or Admin role required' });
        }
    } catch (err) {
        console.error('isCompanyOrAdmin Middleware Error:', err);
        res.status(500).send('Server Error');
    }
};
