const jwt = require('jsonwebtoken');
require('dotenv').config();

const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader) {
            return res.status(401).json({ 
                success: false,
                message: '🛡️ Access denied! No token provided. Login to continue your quest!' 
            });
        }

        const token = authHeader.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({ 
                success: false,
                message: '🛡️ Invalid token format! Use: Bearer <token>' 
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'quest_secret_key');
        req.user = decoded;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                success: false,
                message: '⏰ Your session has expired! Please login again to continue.' 
            });
        }
        return res.status(401).json({ 
            success: false,
            message: '💀 Invalid token! The dark forces have corrupted your credentials.' 
        });
    }
};

module.exports = authMiddleware;
