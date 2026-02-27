const express = require('express');
const sql = require('../db'); 
const { authenticateUser } = require('../middleware/authMiddleware');
const router = express.Router();

router.post("/", async (req, res) => {
    try {
        if (!Array.isArray(req.body) || req.body.length === 0) {
            return res.status(400).json({ error: "Request body must be a non-empty array" });
        }

        
        
        await sql.begin(async (transaction) => {
            
            const tutor_id = req.body[0].tutor_id;
            
            if (!tutor_id) {
                throw new Error("Missing tutor_id in request");
            }
            
            
            await transaction`
                DELETE FROM tutor_slots WHERE tutor_id = ${tutor_id};
            `;
            
            const insertedSlots = [];
            const addedSubjects = new Set(); 
            const subjectsToKeep = new Set(); 
            
            
            for (const slot of req.body) {
                const { subject, description, price, weekday, start_time, end_time, duration, isbooked } = slot;
                
                
                if (!subject || !price || !weekday || !start_time || !duration) {
                    throw new Error(`Missing required fields in slot: ${JSON.stringify(slot)}`);
                }

                
                subjectsToKeep.add(subject);

                
                const slotResult = await transaction`
                    INSERT INTO tutor_slots 
                    (tutor_id, subject, description, price, weekday, start_time, end_time, duration, isbooked)
                    VALUES (
                        ${tutor_id}, 
                        ${subject}, 
                        ${description}, 
                        ${price}, 
                        ${weekday}, 
                        ${start_time}, 
                        ${end_time}, 
                        ${duration}, 
                        ${isbooked}
                    ) RETURNING *
                `;
                
                insertedSlots.push(slotResult[0]);

                
                const subjectKey = `${tutor_id}_${subject}`;
                if (!addedSubjects.has(subjectKey)) {
                    
                    const checkResult = await transaction`
                        SELECT 1 FROM tutor_subjects 
                        WHERE tutor_id = ${tutor_id} AND subject = ${subject}
                    `;

                    if (checkResult.length === 0) {
                        
                        await transaction`
                            INSERT INTO tutor_subjects (tutor_id, subject)
                            VALUES (${tutor_id}, ${subject})
                        `;
                    }
                    
                    addedSubjects.add(subjectKey);
                }
            }

            res.status(201).json(insertedSlots);
        });
        
    } catch (error) {
        console.error("Error saving tutor slots:", error);
        res.status(500).json({ error: error.message || "Internal Server Error" });
    }
});

router.get("/:id", async (req, res) => {
    const { id } = req.params;

    try {
        
        const result = await sql`
            SELECT * FROM tutor_slots WHERE tutor_id = ${id}
        `;

        res.status(200).json(result);
    } catch (error) {
        console.error("Error fetching tutor slots:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

module.exports = router;