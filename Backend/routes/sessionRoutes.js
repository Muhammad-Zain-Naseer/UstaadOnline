const express = require('express');
const router = express.Router();
const sql = require('../db'); 
const { authenticateUser } = require('../middleware/authMiddleware');
const nodemailer = require('nodemailer');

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

router.get('/tutor/:tutor_id/subjects', async (req, res) => {
    const { tutor_id } = req.params;

    try {
        
        const result = await sql`
            SELECT subject
            FROM tutor_subjects
            WHERE tutor_id = ${tutor_id};
        `;

        const subjects = result.map(row => row.subject);
        res.json(subjects);
    } catch (err) {
        console.error('Error fetching tutor subjects:', err);
        res.status(500).json({ error: 'Database error occurred.' });
    }
});


router.get('/available-slots/:tutor_id/:subject', async (req, res) => {
    const { tutor_id, subject } = req.params;

    try {
        
        const result = await sql`
            SELECT ts.availability_id, ts.tutor_id, ts.weekday, ts.start_time, ts.duration, ts.subject, ts.price 
            FROM tutor_slots ts 
            WHERE ts.tutor_id = ${tutor_id} AND ts.subject = ${subject} AND ts.isbooked = false 
            ORDER BY ts.start_time;
        `;
        
        if (result.length > 0) {
            res.json(result);
        } else {
            res.status(404).json({ message: 'No available slots found for this tutor and subject.' });
        }
    } catch (err) {
        console.error('Error querying the database:', err);
        res.status(500).json({ error: 'Database error occurred.' });
    }
});

router.post('/book-session', authenticateUser, async (req, res) => {
    const student_id = req.user.userId;
    const { availability_id, weeks = 1, session_date } = req.body;

    try {
        
        const result = await sql`
            SELECT tutor_id, start_time, duration, subject, weekday
            FROM tutor_slots
            WHERE availability_id = ${availability_id} AND isbooked = false;
        `;

        if (result.length === 0) {
            return res.status(400).json({ message: 'The selected slot is already booked or does not exist.' });
        }

        const { tutor_id, start_time, duration, subject, weekday } = result[0];

        
        const usersResult = await sql`
            SELECT 
                student.name AS student_name, student.email AS student_email,
                tutor.name AS tutor_name, tutor.email AS tutor_email
            FROM 
                users student, 
                users tutor
            WHERE 
                student.user_id = ${student_id} AND tutor.user_id = ${tutor_id};
        `;
        
        if (usersResult.length === 0) {
            return res.status(404).json({ message: 'User information not found.' });
        }

        const { student_name, student_email, tutor_name, tutor_email } = usersResult[0];

        const baseDate = new Date(session_date);
        
        const insertedSessions = [];

        for (let i = 0; i < weeks; i++) {
            const sessionDate = new Date(baseDate);
            sessionDate.setDate(baseDate.getDate() + i * 7);
            const sessionDateStr = sessionDate.toISOString().split('T')[0];

            
            const conflictResult = await sql`
                SELECT *
                FROM sessions
                WHERE student_id = ${student_id}
                AND session_date = ${sessionDateStr}
                AND (
                    (session_time < ${start_time} + INTERVAL '1 minute' * ${duration} AND session_time + INTERVAL '1 minute' * duration > ${start_time})
                    OR
                    (session_time + INTERVAL '1 minute' * duration > ${start_time} AND session_time < ${start_time} + INTERVAL '1 minute' * ${duration})
                );
            `;

            if (conflictResult.length > 0) {
                return res.status(400).json({
                    message: `Conflict detected for week ${i + 1} on ${sessionDateStr}. Booking aborted.`
                });
            }

            
            const insertResult = await sql`
                INSERT INTO sessions (student_id, tutor_id, subject, session_date, session_time, duration)
                VALUES (${student_id}, ${tutor_id}, ${subject}, ${sessionDateStr}, ${start_time}, ${duration})
                RETURNING *;
            `;

            insertedSessions.push(insertResult[0]);
        }

        
        await sql`
            UPDATE tutor_slots
            SET isbooked = true
            WHERE availability_id = ${availability_id};
        `;

        const emailSubject = `New Session Booking - UstaadOnline`;
        const sessionTime = new Date(`1970-01-01T${start_time}`).toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit', 
            hour12: true 
        });
        
        const emailBody = `
Dear ${tutor_name},

You have a new session booking request!

Details:
- Student: ${student_name}
- Subject: ${subject}
- Duration: ${duration} minutes
- Number of weeks: ${weeks}

Session schedule:
${insertedSessions.map(session => 
    `- Date: ${new Date(session.session_date).toLocaleDateString()}, Time: ${sessionTime}`
).join('\n')}

Please note: You have a maximum of 24 hours to approve this session request. If you do not respond within this time, the request will expire automatically.

Please log in to your UstaadOnline account to view more details.

Best regards,
UstaadOnline Team
        `;

        try {
            await sendEmail(tutor_email, emailSubject, emailBody);
        } catch (emailError) {
            console.error('Error sending email notification:', emailError);
        }

        res.status(201).json({
            message: 'Your request has been forwarded to the Tutor successfully!',
            booked_sessions: insertedSessions
        });
    } catch (err) {
        console.error('Error booking the session:', err);
        res.status(500).json({ error: 'Error booking the session.' });
    }
});


router.get('/calendar', authenticateUser, async (req, res) => {
    const student_id = req.user.userId;
    const { year, month } = req.query;
    
    try {
        let sessionsResult;
        
        if (year && month) {
            
            sessionsResult = await sql`
                SELECT 
                    session_id, 
                    tutor_id, 
                    student_id, 
                    subject, 
                    to_char(session_date, 'YYYY-MM-DD') AS session_date,
                    to_char(session_time, 'HH24:MI:SS') AS session_time,
                    duration,
                    session_status
                FROM 
                    sessions 
                WHERE 
                    student_id = ${student_id}
                    AND EXTRACT(YEAR FROM session_date) = ${year}
                    AND EXTRACT(MONTH FROM session_date) = ${month}
                    AND session_status IN ('Pending', 'Completed')
                ORDER BY 
                    session_date, session_time;
            `;
        } else {
            
            sessionsResult = await sql`
                SELECT
                    session_id,
                    tutor_id,
                    student_id,
                    subject,
                    to_char(session_date, 'YYYY-MM-DD') AS session_date,
                    to_char(session_time, 'HH24:MI:SS') AS session_time,
                    duration,
                    session_status
                FROM sessions
                WHERE student_id = ${student_id}
                    AND session_status IN ('Pending','Completed')
                ORDER BY session_date, session_time;
            `;
        }
        
        
        const sessionsWithTutors = await Promise.all(sessionsResult.map(async (session) => {
            try {
                
                const tutorResult = await sql`
                    SELECT name
                    FROM users
                    WHERE user_id = ${session.tutor_id};
                `;
                
                if (tutorResult.length > 0) {
                    session.tutor_name = tutorResult[0].name;
                } else {
                    session.tutor_name = `Tutor #${session.tutor_id}`;
                }
            } catch (error) {
                session.tutor_name = `Tutor #${session.tutor_id}`;
            }
            return session;
        }));

        res.json(sessionsWithTutors);
    } catch (err) {
        console.error('Error fetching calendar sessions:', err);
        res.status(500).json({ error: 'Database error occurred.' });
    }
});


router.get('/calendar/date/:date', authenticateUser, async (req, res) => {
    const student_id = req.user.userId;
    const { date } = req.params;
    
    try {
        
        const result = await sql`
            SELECT 
                s.session_id, 
                s.tutor_id, 
                s.student_id, 
                s.subject, 
                to_char(session_date, 'YYYY-MM-DD') AS session_date,
                to_char(session_time, 'HH24:MI:SS') AS session_time,
                s.duration,
                s.session_status,
                u.name as tutor_name
            FROM 
                sessions s
            JOIN
                users u ON s.tutor_id = u.user_id
            WHERE 
                s.student_id = ${student_id}
                AND s.session_date = ${date}
                AND s.session_status IN ('Pending', 'Completed')
            ORDER BY 
                s.session_time;
        `;
        
        res.json(result);
    } catch (err) {
        console.error('Error fetching sessions for date:', err);
        res.status(500).json({ error: 'Database error occurred.' });
    }
});

module.exports = router;