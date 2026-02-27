const express = require('express');
const sql = require('../db'); // Changed from pool to sql
const { authenticateUser } = require('../middleware/authMiddleware');
const router = express.Router();


async function fetchStudyPlans(userId, completed, sort) {
    // Changed to use sql template literals with conditionals
    if (completed !== undefined) {
        const completedValue = completed === 'true';
        
        if (sort === 'newest') {
            return await sql`
                SELECT * FROM study_plans 
                WHERE user_id = ${userId} AND completed = ${completedValue}
                ORDER BY created_at DESC
            `;
        } else {
            return await sql`
                SELECT * FROM study_plans 
                WHERE user_id = ${userId} AND completed = ${completedValue}
            `;
        }
    } else {
        if (sort === 'newest') {
            return await sql`
                SELECT * FROM study_plans 
                WHERE user_id = ${userId}
                ORDER BY created_at DESC
            `;
        } else {
            return await sql`
                SELECT * FROM study_plans 
                WHERE user_id = ${userId}
            `;
        }
    }
}

async function addStudyPlan(userId, subject, description) {
    // Changed to use sql template literals
    const result = await sql`
        INSERT INTO study_plans (user_id, subject, description) 
        VALUES (${userId}, ${subject}, ${description}) 
        RETURNING *
    `;
    return result[0];
}

async function completeStudyPlan(id, userId) {
    // Changed to use sql template literals
    const result = await sql`
        UPDATE study_plans 
        SET completed = true 
        WHERE id = ${id} AND user_id = ${userId} 
        RETURNING *
    `;
    return result[0];
}

async function deleteStudyPlan(id, userId) {
    // Changed to use sql template literals
    const result = await sql`
        DELETE FROM study_plans 
        WHERE id = ${id} AND user_id = ${userId} 
        RETURNING *
    `;
    return result[0];
}

async function getProgress(userId) {
    // Changed to use sql template literals
    const totalPlans = await sql`
        SELECT COUNT(*) FROM study_plans WHERE user_id = ${userId}
    `;
    const completedPlans = await sql`
        SELECT COUNT(*) FROM study_plans WHERE user_id = ${userId} AND completed = true
    `;

    const total = parseInt(totalPlans[0].count, 10);
    const completed = parseInt(completedPlans[0].count, 10);

    return total === 0 ? 0 : ((completed / total) * 100).toFixed(2);
}


router.get('/', authenticateUser, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { completed, sort } = req.query;
        const plans = await fetchStudyPlans(userId, completed, sort);
        res.json(plans);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', authenticateUser, async (req, res) => {
    try {
        const { subject, description } = req.body;
        const userId = req.user.userId;
        const newPlan = await addStudyPlan(userId, subject, description);
        res.status(201).json(newPlan);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id', authenticateUser, async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        const updatedPlan = await completeStudyPlan(id, userId);

        if (!updatedPlan) {
            return res.status(404).json({ error: 'Study plan not found' });
        }

        res.json(updatedPlan);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', authenticateUser, async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        const deletedPlan = await deleteStudyPlan(id, userId);

        if (!deletedPlan) {
            return res.status(404).json({ error: 'Study plan not found' });
        }

        res.json({ message: 'Study plan deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/progress', authenticateUser, async (req, res) => {
    try {
        const userId = req.user.userId;
        const progress = await getProgress(userId);
        res.json({ progress });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;