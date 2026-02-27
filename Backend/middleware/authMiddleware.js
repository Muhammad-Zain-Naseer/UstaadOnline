
const sql = require('../db'); 
const jwt = require('jsonwebtoken');

const authenticateUser = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized: No token provided' });
    }

    const token = authHeader.split(' ')[1];

    try {
        
        const blacklisted = await sql`
            SELECT * FROM blacklisted_tokens WHERE token = ${token}
        `;
        
        if (blacklisted.length > 0) {
            return res.status(403).json({ error: 'Forbidden: Token has been logged out' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
 
        
        const userResult = await sql`
            SELECT role FROM users WHERE user_id = ${decoded.userId}
        `;

        if (userResult.length === 0) {
            return res.status(403).json({ error: 'Forbidden: User not found' });
        }

        req.user = {
            userId: decoded.userId,
            role: userResult[0].role 
        };

        next();
    } catch (err) {
        return res.status(403).json({ error: 'Forbidden: Invalid token' });
    }
};

const authenticateAdmin = async (req, res, next) => {
    try {
        
        const userResult = await sql`
            SELECT role FROM users WHERE user_id = ${req.user.userId}
        `;

        if (userResult.length === 0 || userResult[0].role !== 'admin') {
            return res.status(403).json({ error: 'Forbidden: Admin access only' });
        }

        next();
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
};


const authenticateTutor = async (req, res, next) => {
    try {
        
        const userResult = await sql`
            SELECT role FROM users WHERE user_id = ${req.user.userId}
        `;

        if (userResult.length === 0 || userResult[0].role !== 'tutor') {
            return res.status(403).json({ error: 'Forbidden: Tutor access only' });
        }

        next();
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { authenticateUser, authenticateAdmin, authenticateTutor };