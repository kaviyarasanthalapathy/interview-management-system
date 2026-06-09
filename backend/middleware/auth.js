const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
    // Get token from header
    const authHeader = req.header('Authorization');
    const token = authHeader && authHeader.split(' ')[1]; // Expecting "Bearer <token>"

    // Check if not token
    if (!token) {
        console.log(`[AUTH] No token found in request to ${req.originalUrl}`);
        return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    // Verify token
    try {
        const secret = process.env.JWT_SECRET || 'thalapathy-super-secret-2026-gomathi';
        const decoded = jwt.verify(token, secret);
        req.user = decoded.user;
        next();
    } catch (err) {
        console.log(`[AUTH] Token verification failed for request to ${req.originalUrl}`);
        console.log(`[AUTH] Error: ${err.message}`);
        console.log(`[AUTH] Token prefix: ${token.substring(0, 15)}...`);
        console.log(`[AUTH] Expected Secret prefix: ${(process.env.JWT_SECRET || 'thalapathy').substring(0, 5)}...`);

        res.header('X-Auth-Error', err.message);
        res.status(401).json({ msg: 'Token is not valid', error: err.message });
    }
};
