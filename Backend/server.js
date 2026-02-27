require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const tutorRoutes = require("./routes/tutorRoutes");
const studyPlannerRoutes = require('./routes/studyPlannerRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

const reviewRoutes = require('./routes/reviewRoutes');
const sessionRoutes = require('./routes/mySessionRoutes');

const tutorProfileRoutes = require('./routes/tutorProfileRoutes');
const messagesRoutes = require('./routes/messagesRoutes');


const publicTutorRoutes = require("./routes/publicTutorRoutes");

const booksessionRoutes = require("./routes/sessionRoutes"); 
const tutorSlotsRoutes = require("./routes/tutorSlotsRoutes"); 




const app = express();

// Middleware
app.use(cors());
app.use(express.json());


// Routes
app.use("/api/public", publicTutorRoutes);
app.use('/api/study-planner', studyPlannerRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use("/api/tutors", tutorRoutes); 
app.use('/api/payment', paymentRoutes);
app.use("/api/review", reviewRoutes);
app.use('/api/education', tutorProfileRoutes);
app.use('/api/messages', messagesRoutes);
app.use("/api/tutor", sessionRoutes);
app.use("/api/sessions", booksessionRoutes);
app.use("/api/tutorSlots",tutorSlotsRoutes)


app.get('/', (req, res) => {
    res.send('UstaadOnline API is running');
});


const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
