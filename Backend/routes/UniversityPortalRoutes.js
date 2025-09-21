import express from 'express';
import multer from 'multer';
import fs from 'fs';
import NodeRSA from 'node-rsa'; // Import node-rsa for encryption
import { addFile } from '../utils/ipfs.js';
import { generateStudentCertificate } from '../utils/generateStudentCertificate.js';
import { requestDegreeVerification } from '../utils/student.js';
import { verifyRequest, getPendingRequests, rejectRequest,getRequestStatusByStudentId, storeStudentDetails, checkExistingRequest, storeStudentDocument, getStudentDocument, updateDocumentIssuedStatus, getDocumentIssuedStatus } from '../utils/universityContract.js';
import { getApprovedValidationRequests } from '../utils/educationMinistry.js';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

let pendingRequestsCache = {}; 

// Function to encrypt data using the student's public key
function encryptWithPublicKey(publicKey, data) {
    try {
        if (!publicKey || !publicKey.startsWith('-----BEGIN PUBLIC KEY-----')) {
            throw new Error('Invalid public key format.');
        }

        const key = new NodeRSA(publicKey, 'public');
        if (!key.isPublic()) {
            throw new Error('Invalid public key provided.');
        }

        const encrypted = key.encrypt(data, 'base64');
        return encrypted;
    } catch (error) {
        console.error('❌ Error during encryption:', error);
        throw new Error(`Encryption failed: ${error.message}`);
    }
}

// Function to decrypt data using the student's private key
function decryptWithPrivateKey(privateKey, encryptedData) {
    try {
        if (!privateKey) {
            throw new Error('Private key is required for decryption.');
        }

        // Initialize NodeRSA with the private key
        const key = new NodeRSA(privateKey, 'private');
        
        // Ensure the key is valid
        if (!key.isPrivate()) {
            throw new Error('Invalid private key provided.');
        }

        // Decrypt the data
        const decrypted = key.decrypt(encryptedData, 'utf8');
        return decrypted;
    } catch (error) {
        console.error('❌ Error during decryption:', error);
        throw new Error(`Decryption failed: ${error.message}`);
    }
}

router.post('/request-degree-verification', async (req, res) => {
    try {
        const { account, firstName, lastName, rollNo, universityAddress, degree, gender, dob, email, publicKey } = req.body;
        
        // Create a studentDetails object
        const studentDetails = { 
            firstName, 
            lastName, 
            rollNo, 
            universityAddress, 
            degree, 
            gender, 
            dob, 
            email, 
            publicKey 
        };

        // Call the requestDegreeVerification function with account and studentDetails
        await requestDegreeVerification(account, studentDetails);

        res.status(200).send({ message: 'Degree verification requested successfully' });
    } catch (error) {
        console.error('Route Error:', error);
        res.status(500).send({
            error: 'Failed to request degree verification',
            details: error.message
        });
    }
});

router.post('/verify-request', async (req, res) => {
    try {
        const { requestId, universityAddress, studentDetails } = req.body;

        if (!studentDetails || Object.keys(studentDetails).length === 0) {
            return res.status(400).send({ error: 'Student details are required' });
        }

        const existingRequest = await checkExistingRequest(requestId);
        if (existingRequest) {
            return res.status(409).send({ message: 'Validation request for this student already exists.' });
        }

        await verifyRequest(requestId, studentDetails, universityAddress);

        // Store student details in cache (including publicKey)
        pendingRequestsCache[requestId] = { ...studentDetails, publicKey: studentDetails.publicKey };

        res.status(200).send({ message: 'Request verified and validation sent to Education Ministry' });
    } catch (error) {
        console.error('Error verifying request or submitting validation:', error);
        res.status(500).send({ error: 'Failed to verify request and submit validation' });
    }
});



router.post('/reject-request', async (req, res) => {
    try {
        const { requestId, universityAddress } = req.body;

        if (!requestId || !universityAddress) {
            return res.status(400).send({ error: 'Request ID and university address are required' });
        }

        // Call the rejectRequest utility function
        await rejectRequest(universityAddress, requestId);

        res.status(200).send({ message: 'Request rejected successfully' });
    } catch (error) {
        console.error('Error rejecting request:', error);
        res.status(500).send({ error: 'Failed to reject request', details: error.message });
    }
});



router.get('/pending-requests', async (req, res) => {
    try {
        const { account, universityAddress } = req.query;
        if (!account || !universityAddress) {
            return res.status(400).send({ error: 'Account and university address are required' });
        }

        const requests = await getPendingRequests(account, universityAddress);

        // Cache student details for issued documents
        requests.forEach(request => {
            pendingRequestsCache[request.requestId] = request.studentDetails;
        });

        res.status(200).send(requests);
    } catch (error) {
        console.error('Error fetching pending requests:', error);
        res.status(500).send({ error: 'Failed to fetch pending requests' });
    }
});

router.get('/approved-validation-requests', async (req, res) => {
    try {
        const { universityAddress } = req.query;
        if (!universityAddress) {
            return res.status(400).send({ error: 'University address is required' });
        }

        const approvedRequests = await getApprovedValidationRequests(universityAddress);

        // Fetch documentIssued status for each request
        const enrichedRequests = await Promise.all(approvedRequests.map(async (request) => {
            const documentIssued = await getDocumentIssuedStatus(universityAddress, request.requestId);

            return {
                ...request,
                studentDetails: pendingRequestsCache[request.requestId] || null,
                documentIssued: documentIssued || false // Ensure this field is returned
            };
        }));

        res.status(200).send(enrichedRequests);
    } catch (error) {
        console.error('Error fetching approved requests:', error);
        res.status(500).send({ 
            error: 'Failed to fetch approved validation requests',
            details: error.message 
        });
    }
});

router.post('/issue-document', async (req, res) => {
    try {
        const { requestId, universityAccount } = req.body;

        if (!requestId || !universityAccount) {
            return res.status(400).send({ error: 'Request ID and university account address are required' });
        }

        console.log("📌 Fetching student details for request ID:", requestId);

        const studentDetails = pendingRequestsCache[requestId];
        if (!studentDetails || !studentDetails.rollNo || !studentDetails.firstName || 
            !studentDetails.degree || !studentDetails.publicKey) {
            console.error("❌ Missing required student details or public key:", studentDetails);
            return res.status(400).send({ error: 'Missing required student details or public key.' });
        }

        const studentId = studentDetails.rollNo;

        // Generate the certificate
        let filePath;
        try {
            console.log("📌 Generating certificate...");
            filePath = await generateStudentCertificate(studentDetails);
            console.log("✅ Certificate generated at:", filePath);
        } catch (error) {
            console.error('❌ Error generating certificate:', error);
            return res.status(500).send({ error: 'Failed to generate certificate', details: error.message });
        }

        // Read the certificate file
        let fileContent;
        try {
            console.log("📌 Reading certificate file...");
            fileContent = fs.readFileSync(filePath);
        } catch (error) {
            console.error('❌ Error reading certificate file:', error);
            return res.status(500).send({ error: 'Failed to read certificate file', details: error.message });
        }

        const fileName = `${studentDetails.rollNo}_certificate.pdf`;

        // Upload the certificate to IPFS
        let ipfsHash;
        try {
            console.log("📌 Uploading certificate to IPFS...");
            const result = await addFile(fileContent, fileName);
            ipfsHash = result.ipfsHash;
            console.log(`✅ Document uploaded to IPFS: ${ipfsHash}`);
        } catch (error) {
            console.error('❌ Error uploading document to IPFS:', error);
            return res.status(500).send({ error: 'Failed to upload document to IPFS', details: error.message });
        }

        // Encrypt the IPFS hash and link using the student's public key
        const studentPublicKey = studentDetails.publicKey;
        console.log("📌 Using public key for encryption:", studentPublicKey);
        let encryptedData;
        try {
            encryptedData = encryptWithPublicKey(studentPublicKey, JSON.stringify({ ipfsHash, fileName }));
        } catch (error) {
            console.error('❌ Error encrypting data:', error);
            return res.status(500).send({ error: 'Failed to encrypt data', details: error.message });
        }

        // Store the encrypted data in the blockchain
        try {
            console.log("📌 Storing document on blockchain...");
            await storeStudentDocument(universityAccount, requestId, studentId, studentDetails.firstName + ' ' + studentDetails.lastName, studentDetails.degree, encryptedData, ipfsHash);
            console.log("✅ Document stored on blockchain");
        } catch (error) {
            console.error('❌ Error storing document on blockchain:', error);
            return res.status(500).send({ error: 'Failed to store document on blockchain', details: error.message });
        }

        // Update the document issued status in the blockchain
        try {
            console.log("📌 Updating document issued status...");
            await updateDocumentIssuedStatus(universityAccount, requestId, true);
            console.log("✅ Document issued status updated");
        } catch (error) {
            console.error('❌ Error updating document issued status:', error);
            return res.status(500).send({ error: 'Failed to update document issued status', details: error.message });
        }

        res.status(200).send({ 
            message: 'Document issued and encrypted data stored on IPFS successfully' 
        });
    } catch (error) {
        console.error('❌ Error issuing document:', error);
        res.status(500).send({ error: 'Failed to issue document', details: error.message });
    }
});

router.get('/retrieve-document', async (req, res) => {
    try {
        const { studentId, privateKey } = req.query;

        if (!studentId || !privateKey) {
            return res.status(400).send({ error: 'Student ID and private key are required' });
        }

        // Fetch the encrypted data from the blockchain
        const { encryptedIpfsHash, actualIpfsHash, message } = await getStudentDocument(studentId);

        // Decrypt the data using the student's private key
        const decryptedData = decryptWithPrivateKey(privateKey, encryptedIpfsHash);
        const { ipfsHash, fileName } = JSON.parse(decryptedData);

        res.status(200).send({
            ipfsHash,
            fileName,
            message: 'Document retrieved successfully'
        });
    } catch (error) {
        console.error('Error retrieving document:', error);
        res.status(500).send({ error: 'Failed to retrieve document', details: error.message });
    }
});


router.get('/request-status', async (req, res) => {
    try {
        const { studentId } = req.query;

        if (!studentId) {
            return res.status(400).send({ error: 'Student ID is required' });
        }

        // Call the utility function
        const status = await getRequestStatusByStudentId(req.account, studentId);

        // Convert the BigInt status to a string
        res.status(200).send({ status: status.toString() });
    } catch (error) {
        console.error('Error fetching request status:', error);
        res.status(500).send({ error: 'Failed to fetch request status', details: error.message });
    }
});
export default router;