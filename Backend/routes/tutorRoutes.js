const express = require("express");
const sql = require("../db"); 
const router = express.Router();
const { authenticateUser, authenticateTutor } = require('../middleware/authMiddleware');


router.get("/search", async (req, res) => {
    const { subject, name } = req.query;

    
    
    try {
        let tutors;

        if (subject && name) {
            
            tutors = await sql`
                SELECT users.user_id, users.name, users.email, users.qualification, users.session_rate, tutor_subjects.subject
                FROM users
                JOIN tutor_subjects ON users.user_id = tutor_subjects.tutor_id
                WHERE users.role = 'tutor' 
                AND users.is_tutor_verified = TRUE
                AND tutor_subjects.subject ILIKE ${'%' + subject + '%'}
                AND users.name ILIKE ${'%' + name + '%'}
            `;
        } else if (subject) {
            
            tutors = await sql`
                SELECT users.user_id, users.name, users.email, users.qualification, users.session_rate, tutor_subjects.subject
                FROM users
                JOIN tutor_subjects ON users.user_id = tutor_subjects.tutor_id
                WHERE users.role = 'tutor' 
                AND users.is_tutor_verified = TRUE
                AND tutor_subjects.subject ILIKE ${'%' + subject + '%'}
            `;
        } else if (name) {
            
            tutors = await sql`
                SELECT users.user_id, users.name, users.email, users.qualification, users.session_rate, tutor_subjects.subject
                FROM users
                JOIN tutor_subjects ON users.user_id = tutor_subjects.tutor_id
                WHERE users.role = 'tutor' 
                AND users.is_tutor_verified = TRUE
                AND users.name ILIKE ${'%' + name + '%'}
            `;
        } else {
            
            tutors = await sql`
                SELECT users.user_id, users.name, users.email, users.qualification, users.session_rate, tutor_subjects.subject
                FROM users
                JOIN tutor_subjects ON users.user_id = tutor_subjects.tutor_id
                WHERE users.role = 'tutor' 
                AND users.is_tutor_verified = TRUE
            `;
        }

        res.json(tutors);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Server error" });
    }
});


router.get("/:tutorId", async (req, res) => {
    const { tutorId } = req.params;

    try {
        
        const result = await sql`
            SELECT users.user_id, users.name, users.email, ee.degree, tslots.price AS session_rate, ARRAY_AGG(DISTINCT ts.subject) AS subjects
            FROM users
            JOIN tutor_subjects ts ON users.user_id = ts.tutor_id
            JOIN education_entries ee ON users.user_id = ee.user_id
            JOIN tutor_slots tslots ON users.user_id = tslots.tutor_id
            WHERE users.role = 'tutor' AND users.is_tutor_verified = TRUE AND users.user_id = ${tutorId}
            GROUP BY users.user_id, users.name, users.email, ee.degree, tslots.price
        `;

        if (result.length === 0) {
            return res.status(404).json({ error: 'Tutor not found or not verified' });
        }
        
        res.json(result[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Server error" });
    }
});


router.get('/teacher-dashboard', authenticateUser, authenticateTutor, (req, res) => {
    res.json({ message: 'Welcome Teacher!' });
});

module.exports = router;