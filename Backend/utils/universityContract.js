import Web3 from 'web3';
import UniversityContract from '../build/contracts/UniversityContract.json' assert { type: 'json' };
import EducationMinistryContract from '../build/contracts/EducationMinistryContract.json' assert { type: 'json' };
import { addFile } from '../utils/ipfs.js'; // Importing the IPFS function

const web3 = new Web3(Web3.givenProvider || 'http://localhost:7545');

const networkId = await web3.eth.net.getId();

const deployedUniversityNetwork = UniversityContract.networks[networkId];
const universityContract = new web3.eth.Contract(
    UniversityContract.abi,
    deployedUniversityNetwork && deployedUniversityNetwork.address
);

const deployedMinistryNetwork = EducationMinistryContract.networks[networkId];
const educationMinistryContract = new web3.eth.Contract(
    EducationMinistryContract.abi,
    deployedMinistryNetwork && deployedMinistryNetwork.address
);

// Function to submit verification request to the Ministry
export async function verifyRequest(requestId, studentDetails, universityAddress) {
    try {
        const studentDetailsString = JSON.stringify(studentDetails);

        const gasEstimate = await universityContract.methods
            .verifyRequestAndSendValidation(requestId)
            .estimateGas({ from: universityAddress });

        await universityContract.methods
            .verifyRequestAndSendValidation(requestId)
            .send({ from: universityAddress, gas: gasEstimate });

        console.log('✅ Validation request submitted to the Education Ministry');
    } catch (error) {
        console.error('❌ Error submitting validation request:', error);
        throw error;
    }
}



export async function rejectRequest(account, requestId) {
    try {
        console.log(`⏳ Rejecting request with ID: ${requestId}...`);

        // Estimate gas for the transaction
        const gasEstimate = await universityContract.methods
            .rejectRequest(requestId)
            .estimateGas({ from: account });

        // Send the transaction to reject the request
        await universityContract.methods
            .rejectRequest(requestId)
            .send({ from: account, gas: Number(gasEstimate) });

        console.log(`✅ Request ${requestId} rejected successfully.`);
    } catch (error) {
        console.error('❌ Error rejecting request:', error);
        throw new Error(`Failed to reject request: ${error.message}`);
    }
}



// Function to store document on IPFS and send details to student
export async function storeStudentDocument(account, requestId, studentId, name, degree, encryptedIpfsHash, actualIpfsHash) {
    try {
        if (!requestId || !studentId || !name || !degree || !encryptedIpfsHash || !actualIpfsHash) {
            throw new Error("❌ Missing required data: Request ID, student ID, name, degree, or IPFS hashes.");
        }

        console.log("⏳ Storing student document on blockchain...");

        // Call the contract method with both IPFS hashes
        const gasEstimate = await universityContract.methods
            .storeStudentDocument(requestId, studentId, name, degree, encryptedIpfsHash, actualIpfsHash)
            .estimateGas({ from: account });

        await universityContract.methods
            .storeStudentDocument(requestId, studentId, name, degree, encryptedIpfsHash, actualIpfsHash)
            .send({ from: account, gas: Number(gasEstimate) });

        console.log(`✅ Document hashes stored for Student ID: ${studentId}`);
        return { encryptedIpfsHash, actualIpfsHash, message: "Document stored successfully." };
    } catch (error) {
        console.error('❌ Error storing student document:', error);
        throw error;
    }
}

// Check if a validation request already exists
export async function checkExistingRequest(requestId) {
    try {
        return await universityContract.methods
            .isRequestAlreadySubmitted(requestId)
            .call();
    } catch (error) {
        console.error('❌ Error checking existing request:', error);
        throw error;
    }
}

// Function to get pending verification requests
export async function getPendingRequests(account, universityAddress) {
    try {
        const requests = await universityContract.methods
            .getPendingRequests(universityAddress)
            .call({ from: account });

        // Filter requests to include only those with status == Pending
        const pendingRequests = requests.filter(request => 
            parseInt(request.status) === 0 // 0 corresponds to VerificationStatus.Pending
        );

        return pendingRequests.map(request => ({
            requestId: Number(request.requestId),
            studentDetails: typeof request.studentDetails === 'string'
                ? JSON.parse(request.studentDetails)
                : request.studentDetails,
            student: request.student,
            status: parseInt(request.status, 10),
            ipfsHash: request.ipfsHash
        }));
    } catch (error) {
        console.error('❌ Error fetching pending requests:', error);
        throw error;
    }
}

// Store student details
export async function storeStudentDetails(account, studentId, name, degree) {
    try {
        if (!studentId || !name || !degree) {
            throw new Error("❌ Missing required student details.");
        }

        const gasEstimate = await universityContract.methods
            .storeStudentDetails(studentId, name, degree)
            .estimateGas({ from: account });

        await universityContract.methods
            .storeStudentDetails(studentId, name, degree)
            .send({ from: account, gas: Number(gasEstimate) });

        console.log('✅ Student details stored successfully');
    } catch (error) {
        console.error('❌ Error storing student details:', error);
        throw error;
    }
}

// **New Function to Retrieve Document and IPFS Hash** - Fetch document details by studentId
export async function getStudentDocument(studentId) {
    try {
        if (!studentId) {
            throw new Error("❌ Student ID is required.");
        }

        // Fetch student details from the contract
        const studentDetails = await universityContract.methods
            .getStudentDetails(studentId)
            .call();

        console.log("Fetched studentDetails:", studentDetails);

        // Check if the result is an array or an object and extract accordingly
        let retrievedStudentId, name, degree, encryptedIpfsHash, actualIpfsHash;

        if (Array.isArray(studentDetails) && studentDetails.length === 5) {
            [retrievedStudentId, name, degree, encryptedIpfsHash, actualIpfsHash] = studentDetails;
        } else if (studentDetails && studentDetails['0'] && studentDetails['1'] && studentDetails['2'] && studentDetails['3'] && studentDetails['4']) {
            retrievedStudentId = studentDetails['0'];
            name = studentDetails['1'];
            degree = studentDetails['2'];
            encryptedIpfsHash = studentDetails['3'];
            actualIpfsHash = studentDetails['4'];
        } else {
            throw new Error("❌ Invalid student details format returned from contract.");
        }

        if (!encryptedIpfsHash || encryptedIpfsHash === "" || !actualIpfsHash || actualIpfsHash === "") {
            throw new Error('❌ Document not found or not issued for this student.');
        }

        console.log(`✅ Document found for Student ID ${retrievedStudentId}. Encrypted IPFS Hash: ${encryptedIpfsHash}, Actual IPFS Hash: ${actualIpfsHash}`);

        return { encryptedIpfsHash, actualIpfsHash, message: 'Document retrieved successfully' };
    } catch (error) {
        console.error('❌ Error retrieving student document:', error);
        throw error;
    }
}

// Function to listen for document issuance event and notify student
export function listenForDocumentIssued(callback) {
    universityContract.events.DocumentIssued()
        .on('data', event => {
            console.log(`📢 Document Issued: Request ID ${event.returnValues.requestId}`);
            callback({
                requestId: event.returnValues.requestId,
                student: event.returnValues.student,
                ipfsHash: event.returnValues.ipfsHash
            });
        })
        .on('error', error => {
            console.error("❌ Error listening for DocumentIssued event:", error);
        });
}

export async function updateDocumentIssuedStatus(account, requestId, status) {
    try {
        const gasEstimate = await universityContract.methods
            .updateDocumentIssuedStatus(requestId, status)
            .estimateGas({ from: account });

        await universityContract.methods
            .updateDocumentIssuedStatus(requestId, status)
            .send({ from: account, gas: Number(gasEstimate) });

        console.log(`✅ Document issued status updated for request ID: ${requestId}`);
    } catch (error) {
        console.error('❌ Error updating document issued status:', error);
        throw error;
    }
}

export async function getDocumentIssuedStatus(account, requestId) {
    try {
        const status = await universityContract.methods
            .documentIssuedStatus(requestId)
            .call({ from: account });

        return status;
    } catch (error) {
        console.error('❌ Error fetching document issued status:', error);
        throw error;
    }
}




export async function getRequestStatusByStudentId(account, studentId) {
    try {
        if (!studentId) {
            throw new Error("❌ Student ID is required.");
        }

        // Call the smart contract function
        const status = await universityContract.methods
            .getRequestStatusByStudentId(studentId)
            .call({ from: account });

        return status;
    } catch (error) {
        console.error('❌ Error fetching request status:', error);
        throw error;
    }
}
export default universityContract;