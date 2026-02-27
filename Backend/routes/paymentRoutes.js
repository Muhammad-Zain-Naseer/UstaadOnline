const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const router = require('express').Router();
const sql = require('../db'); 
const FrondendUrl = process.env.FRONTEND_URL;

router.post('/', async (req, res) => {
    const { amount, currency, tutor_id } = req.body; 

    try {
        
        const tutor = await sql`SELECT * FROM users WHERE user_id = ${tutor_id} AND role = 'tutor'`;
        if (tutor.length === 0) {
            return res.status(400).json({ error: 'Tutor not found' });
        }

        const paymentIntent = await stripe.paymentIntents.create({
            amount: amount,
            currency: currency,
            metadata: {
                tutor_id: tutor_id
            }
        });
   
        res.json({
            clientSecret: paymentIntent.client_secret
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error during payment intent creation.' });
    }
});

router.post('/create-payment-intent', async (req, res) => {
    const { amount, currency } = req.body;

    try {
        const paymentIntent = await stripe.paymentIntents.create({
            amount, 
            currency,
            automatic_payment_methods: {
                enabled: true,
                allow_redirects: 'never', 
            },
        });
    
        res.json({
            clientSecret: paymentIntent.client_secret,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

router.get('/unpaid-sessions/:user_id', async (req, res) => {
    const { user_id } = req.params;

    try {
        
        const unpaidSessions = await sql`
            SELECT DISTINCT ON (s.session_id)
                s.session_id,
                u.name AS tutor_name, 
                u.email AS tutor_email,
                ts.price, 
                s.duration, 
                s.session_time AS start_time, 
                (s.session_time::time + (s.duration * interval '1 minute'))::time AS end_time, 
                s.session_date
            FROM 
                sessions s
            JOIN 
                users u ON s.tutor_id = u.user_id
            LEFT JOIN 
                tutor_slots ts ON s.tutor_id = ts.tutor_id 
                AND s.subject = ts.subject
                AND ABS(EXTRACT(EPOCH FROM (s.session_time::time - ts.start_time)) / 60) < 30
            WHERE 
                s.student_id = ${user_id}
                AND s.payment_status = 'Pending' 
                AND s.tutor_response_status = 'Accepted'
            ORDER BY s.session_id, ABS(EXTRACT(EPOCH FROM (s.session_time::time - ts.start_time)))
        `;

        if (unpaidSessions.length === 0) {
            return res.status(404).json({ message: 'No unpaid sessions found' });
        }

        res.json(unpaidSessions);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/update-payment-status', async (req, res) => {
    const { sessionId } = req.body;
    
    try {
        
        const updateResult = await sql`
            UPDATE sessions 
            SET payment_status = 'Completed' 
            WHERE session_id = ${sessionId} 
            RETURNING *
        `;
      
        if (updateResult.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Session not found' 
            });
        }
      
        return res.status(200).json({
            success: true,
            message: 'Payment status updated successfully',
            session: updateResult[0]
        });
      
    } catch (err) {
        console.error('Error updating payment status:', err.message);
        return res.status(500).json({ 
            success: false, 
            message: 'Server error while updating payment status' 
        });
    }
});

module.exports = router;