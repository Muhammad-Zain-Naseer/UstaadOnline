const express = require('express');
const sql = require('../db'); 
const { authenticateUser, authenticateAdmin } = require('../middleware/authMiddleware');
const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendEmail = async (to, subject, html) => {
    await transporter.sendMail({
        from: `"UstaadOnline" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html
    });
};

const router = express.Router();

router.get('/tutors/pending', authenticateUser, authenticateAdmin, async (req, res) => {
    try {
        
        const pendingTutors = await sql`
            SELECT users.user_id, users.name, users.email, users.role, 
                   array_agg(tutor_subjects.subject) AS subjects
            FROM users
            LEFT JOIN tutor_subjects ON users.user_id = tutor_subjects.tutor_id
            WHERE role = 'tutor' AND is_tutor_verified = FALSE
            GROUP BY users.user_id
        `;

        res.json(pendingTutors);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/tutors/approve', authenticateUser, authenticateAdmin, async (req, res) => {
    const { tutor_id } = req.body;

    try {
        
        const updateResult = await sql`
            UPDATE users 
            SET is_tutor_verified = TRUE 
            WHERE user_id = ${tutor_id} AND role = 'tutor' 
            RETURNING *
        `;

        if (updateResult.length === 0) {
            return res.status(400).json({ error: 'Tutor not found or already verified' });
        }

        const tutor = updateResult[0];

        await sendEmail(
            tutor.email,
            '🎉 Your Tutor Account is Verified!',
            `<p>Dear ${tutor.name},</p>
            <p>Great news! Your account on <strong>UstaadOnline</strong> has been successfully verified. 🎉</p>
            <p>You may now start offering your services to students.</p>
            <p>Cheers,<br>UstaadOnline Team</p>`
        );

        res.json({ message: 'Tutor verified successfully', tutor });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/tutors/reject', authenticateUser, authenticateAdmin, async (req, res) => {
    const { tutor_id } = req.body;

    try {
        
        const rejectResult = await sql`
            DELETE FROM users 
            WHERE user_id = ${tutor_id} AND role = 'tutor' AND is_tutor_verified = FALSE 
            RETURNING *
        `;

        if (rejectResult.length === 0) {
            return res.status(400).json({ error: 'Tutor not found or already verified' });
        }

        const tutor = rejectResult[0];

        await sendEmail(
            tutor.email,
            '❌ Your Tutor Application Was Rejected',
            `<p>Dear ${tutor.name},</p>
            <p>We appreciate your interest in joining <strong>UstaadOnline</strong>.</p>
            <p>However, your application did not meet our verification requirements at this time.</p>
            <p>You are welcome to reapply later or reach out for more details.</p>
            <p>Kind regards,<br>UstaadOnline Team</p>`
        );

        res.json({ message: 'Tutor verification rejected.' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

router.get('/analytics', authenticateUser, authenticateAdmin, async (req, res) => {
    try {
        
        const totalUsers = await sql`SELECT COUNT(*) FROM users`;
        const totalStudents = await sql`SELECT COUNT(*) FROM users WHERE role = 'student'`;
        const totalTutors = await sql`SELECT COUNT(*) FROM users WHERE role = 'tutor'`;
        const verifiedTutors = await sql`SELECT COUNT(*) FROM users WHERE role = 'tutor' AND is_tutor_verified = TRUE`;
        const pendingTutors = await sql`SELECT COUNT(*) FROM users WHERE role = 'tutor' AND is_tutor_verified = FALSE`;

        res.json({
            total_users: totalUsers[0].count,
            total_students: totalStudents[0].count,
            total_tutors: totalTutors[0].count,
            verified_tutors: verifiedTutors[0].count,
            pending_tutors: pendingTutors[0].count
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

router.get('/admin-dashboard', authenticateUser, authenticateAdmin, (req, res) => {
    res.json({ message: 'Welcome Admin!' });
});

router.get('/tutors/:tutor_id/profile', authenticateUser, authenticateAdmin, async (req, res) => {
    const { tutor_id } = req.params;

    try {
        
        const userResult = await sql`
            SELECT user_id, name, email, role, created_at
            FROM users
            WHERE user_id = ${tutor_id} AND role = 'tutor'
        `;

        if (userResult.length === 0) {
            return res.status(404).json({ error: 'Tutor not found' });
        }

        const tutor = userResult[0];

        
        const degreeResult = await sql`
            SELECT degree
            FROM education_entries
            WHERE user_id = ${tutor_id}
            ORDER BY end_year DESC NULLS LAST, start_year DESC
            LIMIT 1
        `;

        
        const priceResult = await sql`
            SELECT MIN(price) as price
            FROM tutor_slots
            WHERE tutor_id = ${tutor_id}
        `;

        
        const subjectsResult = await sql`
            SELECT subject
            FROM tutor_subjects
            WHERE tutor_id = ${tutor_id}
        `;

        
        const educationResult = await sql`
            SELECT entry_id, institution, degree, field, start_year, end_year, is_current
            FROM education_entries
            WHERE user_id = ${tutor_id}
        `;

        const educationWithDocuments = await Promise.all(
            educationResult.map(async (entry) => {
                
                const documentsResult = await sql`
                    SELECT document_id, file_name, file_type, file_size
                    FROM education_documents
                    WHERE entry_id = ${entry.entry_id}
                `;

                return {
                    ...entry,
                    documents: documentsResult
                };
            })
        );

        res.json({
            ...tutor,
            degree: degreeResult[0]?.degree || null,
            price: priceResult[0]?.price || null,
            subjects: subjectsResult.map(row => row.subject),
            education: educationWithDocuments
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

router.get('/documents/:document_id', authenticateUser, authenticateAdmin, async (req, res) => {
    const { document_id } = req.params;

    try {
        
        const documentQuery = await sql`
            SELECT file_name, file_type, file_data
            FROM education_documents
            WHERE document_id = ${document_id}
        `;

        if (documentQuery.length === 0) {
            return res.status(404).json({ error: 'Document not found' });
        }

        const document = documentQuery[0];

        res.setHeader('Content-Disposition', `attachment; filename=${document.file_name}`);
        res.setHeader('Content-Type', document.file_type);

        res.send(document.file_data);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;