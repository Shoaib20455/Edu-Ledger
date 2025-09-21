import express from 'express';
import {
    validateDocumentAndNotifyUniversity,
    addUniversity,
    getApprovedUniversities,
    updateUniversity,
    deleteUniversity,
    getApprovedEmployers,
    fetchPendingEmployerRequests,
    getPendingValidationRequests,
    requestEmployerAccess,
    validateEmployerAccess,
    isEmployerApproved,
    verifyStudent,
} from '../utils/educationMinistry.js';

const router = express.Router();

// Employer fills details and requests access
router.post('/request-access', async (req, res) => {
    try {
        const { name, company, email, cnic, designation, purpose, employerAddress } = req.body;
        if (!name || !company || !email || !cnic || !designation || !purpose) {
            return res.status(400).json({ error: 'All fields are required.' });
        }

        const requestId = await requestEmployerAccess(name, company, email, cnic, designation, purpose, employerAddress);
        res.json({ message: 'Request submitted successfully!', requestId: Number(requestId) }); // Ensure it's a number
    } catch (error) {
        console.error('Error submitting request:', error);
        res.status(500).json({ error: 'Failed to submit request' });
    }
});

// Education Ministry fetches pending employer requests
router.get('/pending-requests', async (req, res) => {
    try {
        const pendingRequests = await fetchPendingEmployerRequests();
        res.json({ pendingRequests });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch pending requests' });
    }
});

// Validate employer access
router.post('/validate-access', async (req, res) => {
    try {
        const { requestId, decision } = req.body; // 'approve' or 'reject'

        if (!['approve', 'reject'].includes(decision)) {
            return res.status(400).json({ error: 'Invalid decision' });
        }

        await validateEmployerAccess(requestId, decision === 'approve');
        res.json({ message: `Request ${decision}d successfully!` });
    } catch (error) {
        console.error('Error validating request:', error);
        res.status(500).json({ error: 'Failed to validate request' });
    }
});

// Verify student document
router.post('/verify-student', async (req, res) => {
    try {
        const { studentId, employerAddress } = req.body;

        if (!studentId || !employerAddress) {
            return res.status(400).json({ error: 'Student ID and employer address are required' });
        }

        // Check if employer is approved
        const isApproved = await isEmployerApproved(employerAddress);
        if (!isApproved) {
            return res.status(403).json({ error: 'EMPLOYER_NOT_APPROVED' });
        }

        // Call verifyStudent and get the result
        const { ipfsHash, ipfsLink } = await verifyStudent(studentId);

        // Return the response
        res.json({ studentId, ipfsHash, ipfsLink });
    } catch (error) {
        console.error('Error verifying document:', error);
        res.status(500).json({ error: 'Verification failed' });
    }
});


// Education Ministry validates student documents
router.post('/validate-document', async (req, res) => {
    try {
      const { account, requestId, universityAddress } = req.body;
  
      if (!requestId || !universityAddress) {
        return res.status(400).send({ error: 'Request ID and university address are required' });
      }
  
      console.log("Validating document with requestId:", requestId);
      console.log("University address:", universityAddress);
  
      // Step 1: Validate the document and trigger the smart contract event
      await validateDocumentAndNotifyUniversity(account, requestId, universityAddress);
  
      res.status(200).send({ message: 'Document validated and university notified successfully' });
    } catch (error) {
      console.error('Error validating document:', error);
      res.status(500).send({ error: 'Failed to validate document and notify university' });
    }
  });

// Fetch pending validation requests from universities
router.get('/pending-validation-requests', async (req, res) => {
    try {
        const pendingRequests = await getPendingValidationRequests();

        // Convert BigInt properties to regular numbers
        const formattedRequests = pendingRequests.map(request => ({
            requestId: Number(request.requestId),
            universityAddress: request.universityAddress,
            studentDetails: request.studentDetails,
            isValidated: request.isValidated,
        }));

        res.status(200).json(formattedRequests);
    } catch (error) {
        console.error('Error fetching pending validation requests:', error);
        res.status(500).send({ error: 'Failed to fetch pending validation requests' });
    }
});


// Fetch approved employers
router.get('/approved-employers', async (req, res) => {
    try {
        const approvedEmployers = await getApprovedEmployers();
        res.json({ approvedEmployers });
    } catch (error) {
        console.error('Error fetching approved employers:', error);
        res.status(500).json({ error: 'Failed to fetch approved employers' });
    }
});

// Check if employer is approved
router.get('/is-employer-approved', async (req, res) => {
    try {
        const { address } = req.query;
        if (!address) {
            return res.status(400).json({ error: 'Address is required' });
        }

        const isApproved = await isEmployerApproved(address);
        res.json({ isApproved });
    } catch (error) {
        console.error('Error checking employer approval:', error);
        res.status(500).json({ error: 'Failed to check employer approval' });
    }
});

// Add a new university
router.post('/add-university', async (req, res) => {
    try {
        const { universityName, universityAddress } = req.body;
        if (!universityName || !universityAddress) {
            return res.status(400).json({ error: 'University name and address are required.' });
        }

        await addUniversity(universityName, universityAddress);
        res.json({ message: `${universityName} University added successfully!` });
    } catch (error) {
        console.error('Error adding university:', error);
        res.status(500).json({ error: 'Failed to add university' });
    }
});

// Fetch all approved universities
router.get('/approved-universities', async (req, res) => {
    try {
        const approvedUniversities = await getApprovedUniversities();
        res.json({ approvedUniversities });
    } catch (error) {
        console.error('Error fetching approved universities:', error);
        res.status(500).json({ error: 'Failed to fetch approved universities' });
    }
});

// Update university details
router.post('/update-university', async (req, res) => {
    try {
        const { oldAddress, newAddress, newName } = req.body;
        if (!oldAddress || !newAddress || !newName) {
            return res.status(400).json({ error: 'Old address, new address, and new name are required.' });
        }

        await updateUniversity(oldAddress, newAddress, newName);
        res.json({ message: 'University updated successfully!' });
    } catch (error) {
        console.error('Error updating university:', error);
        res.status(500).json({ error: 'Failed to update university' });
    }
});

// Delete a university
router.delete('/delete-university', async (req, res) => {
    try {
        const { universityAddress } = req.body;
        if (!universityAddress) {
            return res.status(400).json({ error: 'University address is required.' });
        }

        await deleteUniversity(universityAddress);
        res.json({ message: 'University deleted successfully!' });
    } catch (error) {
        console.error('Error deleting university:', error);
        res.status(500).json({ error: 'Failed to delete university' });
    }
});

export default router;