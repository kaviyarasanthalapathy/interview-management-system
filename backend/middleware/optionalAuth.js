const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
    // Get token from header
    const authHeader = req.header('Authorization');
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return next();
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'thalapathy-super-secret-2026-gomathi');
        req.user = decoded.user;
        next();
    } catch (err) {
        // If token is invalid, we still proceed as guest but don't attach user
        next();
    }
};
