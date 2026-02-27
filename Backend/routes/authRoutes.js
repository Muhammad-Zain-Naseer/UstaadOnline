const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const sql = require('../db');  
const { authenticateUser } = require('../middleware/authMiddleware');

const router = express.Router();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendVerificationEmail = async (email, token) => {
    const verificationLink = `${process.env.BASE_URL}/api/auth/verify-email?token=${token}`;
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Verify Your Email - UstaadOnline',
        html: `<p>Click <a href="${verificationLink}">here</a> to verify your email.</p>`
    });
};

const sendPasswordResetEmail = async (email, token) => {
    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Reset Your Password - UstaadOnline',
        html: `<p>Click <a href="${resetLink}">here</a> to reset your password. This link is valid for 1 hour.</p>`
    });
};

const hashPassword = async (password) => {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
};

const generateToken = (payload, expiresIn = '24h') => {
    return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
};


router.post("/register", async (req, res) => {
    try {
        const { name, email, password, role, subjects, qualification, session_rate } = req.body;
        if (!name || !email || !password || !role) return res.status(400).json({ error: "Missing required fields" });

        
        const existingUser = await sql`SELECT * FROM users WHERE email = ${email}`;
        if (existingUser.length > 0) return res.status(400).json({ error: "User already exists" });

        const hashedPassword = await hashPassword(password);
        const verificationToken = generateToken({ email }, '1d');

        
        const userResult = await sql`
            INSERT INTO users 
            (name, email, password_hash, role, is_verified, created_at, qualification, session_rate) 
            VALUES 
            (${name}, ${email}, ${hashedPassword}, ${role}, false, NOW(), ${qualification || null}, ${session_rate || null}) 
            RETURNING user_id
        `;
        const userId = userResult[0].user_id;

        await sendVerificationEmail(email, verificationToken);
        res.status(201).json({ message: 'User registered successfully. Please check your email.', user: userResult[0] });
    } catch (error) {
        console.error("Registration Error:", error);
        res.status(500).json({ error: "Server error" });
    }
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        
        const userResult = await sql`SELECT * FROM users WHERE email = ${email}`;
        if (userResult.length === 0) return res.status(401).json({ error: "Invalid email or password" });

        const user = userResult[0];
        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) return res.status(401).json({ error: "Invalid email or password" });
        if (!user.is_verified) return res.status(403).json({ error: 'Please verify your email.' });

        const token = generateToken({ userId: user.user_id, role: user.role });
        res.json({ message: "Login successful", token, role: user.role });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "Server error" });
    }
});

router.get('/verify-email', async (req, res) => {
    const { token } = req.query;
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const email = decoded.email;
        
        
        const updateResult = await sql`UPDATE users SET is_verified = TRUE WHERE email = ${email} RETURNING email`;
        if (updateResult.length === 0) return res.status(400).send("Invalid or expired verification link.");
        res.redirect(`${process.env.FRONTEND_URL}/login`);
    } catch (err) {
        console.error(err.message);
        res.status(400).send("Invalid or expired verification link.");
    }
});

router.get('/profile', authenticateUser, async (req, res) => {
    try {
        const userId = req.user.userId;
        
        
        const result = await sql`SELECT user_id, name, email, role, is_verified FROM users WHERE user_id = ${userId}`;
        if (result.length === 0) return res.status(404).json({ error: 'User not found' });
        res.json(result[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

router.put('/profile', authenticateUser, async (req, res) => {
    const { name, email, password } = req.body;
    const userId = req.user.userId;

    try {
        if (email) {
            
            const emailCheck = await sql`SELECT * FROM users WHERE email = ${email} AND user_id != ${userId}`;
            if (emailCheck.length > 0) return res.status(400).json({ error: 'Email already in use' });
        }

        const hashedPassword = password ? await hashPassword(password) : null;
        
        
        let updatedUser;
        if (name && email && hashedPassword) {
            updatedUser = await sql`
                UPDATE users 
                SET name = ${name}, 
                    email = ${email},
                    password_hash = ${hashedPassword}
                WHERE user_id = ${userId}
                RETURNING user_id, name, email, role, is_verified
            `;
        } else if (name && email) {
            updatedUser = await sql`
                UPDATE users 
                SET name = ${name}, 
                    email = ${email}
                WHERE user_id = ${userId}
                RETURNING user_id, name, email, role, is_verified
            `;
        } else if (name && hashedPassword) {
            updatedUser = await sql`
                UPDATE users 
                SET name = ${name}, 
                    password_hash = ${hashedPassword}
                WHERE user_id = ${userId}
                RETURNING user_id, name, email, role, is_verified
            `;
        } else if (email && hashedPassword) {
            updatedUser = await sql`
                UPDATE users 
                SET email = ${email},
                    password_hash = ${hashedPassword}
                WHERE user_id = ${userId}
                RETURNING user_id, name, email, role, is_verified
            `;
        } else if (name) {
            updatedUser = await sql`
                UPDATE users 
                SET name = ${name}
                WHERE user_id = ${userId}
                RETURNING user_id, name, email, role, is_verified
            `;
        } else if (email) {
            updatedUser = await sql`
                UPDATE users 
                SET email = ${email}
                WHERE user_id = ${userId}
                RETURNING user_id, name, email, role, is_verified
            `;
        } else if (hashedPassword) {
            updatedUser = await sql`
                UPDATE users 
                SET password_hash = ${hashedPassword}
                WHERE user_id = ${userId}
                RETURNING user_id, name, email, role, is_verified
            `;
        }
        
        res.json({ message: 'Profile updated successfully', user: updatedUser[0] });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/logout', authenticateUser, async (req, res) => {
    const token = req.headers.authorization.split(' ')[1];
    try {
        
        await sql`INSERT INTO blacklisted_tokens (token) VALUES (${token})`;
        res.json({ message: 'Logged out successfully.' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/forgot-password', async (req, res) => {
    const { email } = req.body;
    try {
        
        const userResult = await sql`SELECT * FROM users WHERE email = ${email}`;
        if (userResult.length === 0) return res.status(404).json({ error: 'User not found' });

        const resetToken = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 3600000);

        
        await sql`UPDATE users SET reset_token = ${resetToken}, reset_token_expiry = ${expiresAt} WHERE email = ${email}`;
        await sendPasswordResetEmail(email, resetToken);

        res.json({ message: 'Password reset email sent.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/reset-password', async (req, res) => {
    const { token, newPassword } = req.body;
    try {
        
        const userResult = await sql`SELECT * FROM users WHERE reset_token = ${token} AND reset_token_expiry > NOW()`;
        if (userResult.length === 0) return res.status(400).json({ error: 'Invalid or expired token' });

        const userId = userResult[0].user_id;
        const hashedPassword = await hashPassword(newPassword);
        
        
        await sql`UPDATE users SET password_hash = ${hashedPassword}, reset_token = NULL, reset_token_expiry = NULL WHERE user_id = ${userId}`;

        res.json({ message: 'Password successfully reset. You can now log in.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;