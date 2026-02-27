const express = require('express');
const router = express.Router();
const sql = require('../db'); 
const { authenticateUser } = require('../middleware/authMiddleware'); 


router.post("/giveReview", authenticateUser, async (req, res) => {
    try {
        const { tutor_id, rating, review_text } = req.body;
        const student_id = req.user.userId;

        
        await sql`
            INSERT INTO reviews (tutor_id, student_id, rating, review_text) 
            VALUES (${tutor_id}, ${student_id}, ${rating}, ${review_text})
        `;

        res.status(201).json({ message: "Review submitted successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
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


router.put('/updateReview/:reviewId', authenticateUser, async (req, res) => {
    const { reviewId } = req.params;
    const { rating, review_text } = req.body;
    const userId = req.user.userId; 

    try {
        
        const reviewCheck = await sql`
            SELECT * FROM reviews 
            WHERE review_id = ${reviewId} AND student_id = ${userId}
        `;

        if (reviewCheck.length === 0) {
            return res.status(403).json({ error: 'Forbidden: You can only edit your own reviews' });
        }

        
        const updatedReview = await sql`
            UPDATE reviews 
            SET rating = ${rating}, review_text = ${review_text}, updated_at = NOW() 
            WHERE review_id = ${reviewId} 
            RETURNING *
        `;

        res.json({ message: 'Review updated successfully', review: updatedReview[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

router.delete('/deleteReview/:reviewId', authenticateUser, async (req, res) => {
    const { reviewId } = req.params;
    const userId = req.user.userId; 

    try {
        
        const reviewCheck = await sql`
            SELECT * FROM reviews 
            WHERE review_id = ${reviewId} AND student_id = ${userId}
        `;

        if (reviewCheck.length === 0) {
            return res.status(403).json({ error: 'Forbidden: You can only delete your own reviews' });
        }

        
        await sql`DELETE FROM reviews WHERE review_id = ${reviewId}`;

        res.json({ message: 'Review deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

router.get('/mySessions', authenticateUser, async (req, res) => {
    try {
        const requestID = req.user.userId; 
        
        
        const sessions = await sql`
            SELECT 
                s.session_id, s.tutor_id, s.student_id, s.subject,
                s.session_date, s.session_time, s.payment_status, s.session_status,
                u.name AS tutor_name,
                ts.price,
                CASE WHEN r.review_id IS NOT NULL THEN true ELSE false END AS reviewed
            FROM sessions s
            JOIN users u ON s.tutor_id = u.user_id
            JOIN tutor_slots ts ON ts.tutor_id = s.tutor_id AND ts.subject = s.subject
            LEFT JOIN reviews r ON r.tutor_id = s.tutor_id AND r.student_id = ${requestID}
            WHERE s.student_id = ${requestID}
            ORDER BY s.session_date DESC
        `;
        
        res.json(sessions);
    } catch (err) {
        console.error("Error fetching student sessions:", err);
        res.status(500).json({ error: "Server error while fetching sessions" });
    }
});


module.exports = router;