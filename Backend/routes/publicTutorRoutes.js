const express = require("express");
const sql = require("../db"); 
const router = express.Router();

router.get("/tutors", async (req, res) => {
    const { query } = req.query;

    try {
        
        
        
        let tutorResults;
        
        if (query) {
            
            tutorResults = await sql`
                SELECT 
                    users.user_id, 
                    users.name, 
                    ARRAY_AGG(tutor_subjects.subject) AS subjects
                FROM 
                    users
                JOIN 
                    tutor_subjects ON users.user_id = tutor_subjects.tutor_id
                WHERE 
                    users.role = 'tutor'
                    AND users.is_tutor_verified = true
                    AND (users.name ILIKE ${'%' + query + '%'} OR tutor_subjects.subject ILIKE ${'%' + query + '%'})
                GROUP BY users.user_id, users.name
            `;
        } else {
            
            tutorResults = await sql`
                SELECT 
                    users.user_id, 
                    users.name, 
                    ARRAY_AGG(tutor_subjects.subject) AS subjects
                FROM 
                    users
                JOIN 
                    tutor_subjects ON users.user_id = tutor_subjects.tutor_id
                WHERE 
                    users.role = 'tutor'
                    AND users.is_tutor_verified = true
                GROUP BY users.user_id, users.name
            `;
        }

        const formattedTutors = tutorResults.map(tutor => ({
            ...tutor,
            subjects: tutor.subjects.join(" | ")
        }));

        res.json(formattedTutors);
    } catch (error) {
        console.error("Error fetching public tutors:", error);
        res.status(500).json({ error: "Server error" });
    }
});

module.exports = router;