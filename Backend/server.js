import express from 'express';
import cors from 'cors';
import universityPortalRoutes from './routes/UniversityPortalRoutes.js'; // Corrected import (lowercase)
import ministryPortalRoutes from './routes/MinistryPortalRoutes.js';     // Corrected import (lowercase)

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/university', universityPortalRoutes); 
app.use('/ministry', ministryPortalRoutes);

app.get('/', (req, res) => {
    res.send(`
        Welcome to the Educational Document Verification System!<br>
        Use the following endpoints:<br>
        - /university/* for student and university actions<br>
        - /ministry/* for employer and ministry actions
    `);
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});