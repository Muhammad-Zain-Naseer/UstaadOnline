const express = require('express');
const router = express.Router();
const sql = require('../db'); 
const nodemailer = require('nodemailer');
const { authenticateUser } = require('../middleware/authMiddleware');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendEmail = async (to, subject, text) => {
    await transporter.sendMail({
        from: `"UstaadOnline" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text
    });
};

router.get('/sessions', authenticateUser, async (req, res) => {
    const tutorId = req.user.userId;
    try {
        
        const deletedSessions = await sql`
            DELETE FROM sessions 
            WHERE tutor_id = ${tutorId} 
              AND tutor_response_status = 'Accepted' 
              AND session_date < CURRENT_DATE
            RETURNING session_id, session_date
        `;

        
        const requests = await sql`
            SELECT s.*, u.name AS student_name
            FROM sessions s
            JOIN users u ON s.student_id = u.user_id
            WHERE s.tutor_id = ${tutorId} 
              AND s.tutor_response_status = 'Pending'
              AND s.session_date >= CURRENT_DATE
        `;

        
        const upcoming = await sql`
            SELECT s.*, u.name AS student_name
            FROM sessions s
            JOIN users u ON s.student_id = u.user_id
            WHERE s.tutor_id = ${tutorId} 
              AND s.tutor_response_status = 'Accepted' 
              AND s.session_date >= CURRENT_DATE
        `;

        for (const request of requests) {
            
            const conflicts = await sql`
                SELECT * FROM sessions 
                WHERE tutor_id = ${tutorId} 
                  AND tutor_response_status = 'Accepted'
                  AND session_date = ${request.session_date}
                  AND session_time = ${request.session_time}
            `;

            if (conflicts.length > 0) {
                
                await sql`
                    UPDATE sessions 
                    SET tutor_response_status = 'Rejected' 
                    WHERE session_id = ${request.session_id}
                `;

                
                const studentEmailRes = await sql`
                    SELECT email FROM users WHERE user_id = ${request.student_id}
                `;
                const studentEmail = studentEmailRes[0]?.email;

                if (studentEmail) {
                    await sendEmail(
                        studentEmail,
                        "Session Request Automatically Rejected",
                        `Your session on ${request.session_date} at ${request.session_time} was automatically rejected due to a scheduling conflict.`
                    );
                }
            }
        }

        
        const refreshedRequests = await sql`
            SELECT s.*, u.name AS student_name
            FROM sessions s
            JOIN users u ON s.student_id = u.user_id
            WHERE s.tutor_id = ${tutorId} 
              AND s.tutor_response_status = 'Pending'
              AND s.session_date >= CURRENT_DATE
        `;

        res.json({
            requests: refreshedRequests,
            upcoming: upcoming
        });
    } catch (err) {
        console.error("Error fetching sessions:", err);
        res.status(500).json({ error: "Internal server error" });
    }
});

router.put('/sessions/:sessionId', authenticateUser, async (req, res) => {
    const tutorId = req.user.userId;
    const { sessionId } = req.params;
    const { status } = req.body;

    if (!['Accepted', 'Rejected'].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
    }

    try {
        
        const sessionResult = await sql`
            SELECT * FROM sessions 
            WHERE session_id = ${sessionId} AND tutor_id = ${tutorId}
        `;

        const session = sessionResult[0];
        if (!session) {
            return res.status(404).json({ error: "Session not found or unauthorized" });
        }

        
        const studentRes = await sql`
            SELECT email FROM users WHERE user_id = ${session.student_id}
        `;
        const studentEmail = studentRes[0]?.email;

        
        await sql`
            UPDATE sessions 
            SET tutor_response_status = ${status}
            WHERE session_id = ${sessionId} AND tutor_id = ${tutorId}
        `;

        if (studentEmail) {
            const formattedDate = new Date(session.session_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
            await sendEmail(
                studentEmail,
                `Session ${status}`,
                `Your session request for ${formattedDate} at ${session.session_time} has been ${status.toLowerCase()} by the tutor.`
            );
        }

        res.json({ message: `Session ${status.toLowerCase()} successfully` });
    } catch (err) {
        console.error("Error updating session:", err);
        res.status(500).json({ error: "Internal server error" });
    }
});

router.get('/profile', authenticateUser, async (req, res) => {
    const tutorId = req.user.userId;

    try {
        
        const result = await sql`
            SELECT user_id, name, email 
            FROM users 
            WHERE user_id = ${tutorId} AND role = 'tutor'
        `;

        if (result.length === 0) {
            return res.status(404).json({ error: 'Tutor not found' });
        }

        res.json({
            tutor_id: result[0].user_id,
            name: result[0].name,
            email: result[0].email
        });
    } catch (err) {
        console.error("Error fetching tutor profile:", err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.get('/getReviews/:tutor_id', async (req, res) => {
    try {
        const { tutor_id } = req.params;
        
        
        const reviews = await sql`
            SELECT reviews.*, users.name AS student_name
            FROM reviews
            JOIN users ON reviews.student_id = users.user_id
            WHERE reviews.tutor_id = ${tutor_id}
        `;

        res.json(reviews);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
});

module.exports = router;