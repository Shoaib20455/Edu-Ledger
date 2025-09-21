import Web3 from 'web3';
import EduMinistryContract from '../build/contracts/EducationMinistryContract.json' assert { type: 'json' };
import UniversityContract from '../build/contracts/UniversityContract.json' assert { type: 'json' };

const web3 = new Web3(Web3.givenProvider || 'http://localhost:7545');
const networkId = await web3.eth.net.getId();
const deployedNetwork = EduMinistryContract.networks[networkId];
const educationMinistry = new web3.eth.Contract(
    EduMinistryContract.abi,
    deployedNetwork && deployedNetwork.address
);

const deployedUniversityNetwork = UniversityContract.networks[networkId];
const universityContract = new web3.eth.Contract(
    UniversityContract.abi,
    deployedUniversityNetwork && deployedUniversityNetwork.address
);

export async function requestEmployerAccess(name, company, email, cnic, designation, purpose, employerAddress) {
    try {
        const accounts = await web3.eth.getAccounts();
        const gasEstimate = await educationMinistry.methods
            .requestEmployerAccess(name, company, email, cnic, designation, purpose, employerAddress)
            .estimateGas({ from: accounts[0] });

        const gasLimit = Math.floor(Number(gasEstimate) * 1.5);

        const receipt = await educationMinistry.methods
            .requestEmployerAccess(name, company, email, cnic, designation, purpose, employerAddress)
            .send({ from: accounts[0], gas: gasLimit });

        console.log(`Employer access request submitted. Tx Hash: ${receipt.transactionHash}`);

        // Extract requestId from the event logs
        const event = receipt.events.EmployerRequestSubmitted;
        if (!event) throw new Error('Event not emitted');
        
        const requestId = Number(event.returnValues[0]); // Convert BigInt to Number
        
        return requestId;
    } catch (error) {
        console.error('Error submitting employer access request:', error);
        throw error;
    }
}

export async function fetchPendingEmployerRequests() {
    try {
        const accounts = await web3.eth.getAccounts();
        const pendingRequests = await educationMinistry.methods.getPendingEmployerRequests().call({ from: accounts[0] });

        // Convert each struct object properly
        const formattedRequests = pendingRequests.map(request => ({
            id: Number(request.id),
            name: request.name,
            company: request.company,
            email: request.email,
            cnic: request.cnic,
            designation: request.designation,
            purpose: request.purpose,
            employerAddress: request.employerAddress,
            approved: request.approved
        }));

        return formattedRequests;
    } catch (error) {
        console.error('Error fetching pending employer requests:', error);
        throw error;
    }
}

export async function validateEmployerAccess(requestId, decision) {
    try {
        const accounts = await web3.eth.getAccounts();
        const gasEstimate = await educationMinistry.methods
            .validateEmployerAccess(requestId, decision)
            .estimateGas({ from: accounts[0] });

        const gasLimit = Math.floor(Number(gasEstimate) * 1.5);

        const receipt = await educationMinistry.methods
            .validateEmployerAccess(requestId, decision)
            .send({ from: accounts[0], gas: gasLimit });

        console.log(`Employer validation completed. Tx Hash: ${receipt.transactionHash}`);
        return receipt;
    } catch (error) {
        console.error('Error validating employer request:', error);
        throw error;
    }
}

export async function isEmployerApproved(employerAddress) {
    return await educationMinistry.methods.isEmployerApproved(employerAddress).call();
}

export async function storeDocument(studentId, ipfsHash, account) {
    try {
        await educationMinistry.methods.storeDocument(studentId, ipfsHash).send({ from: account });
        console.log('Document stored successfully');
    } catch (error) {
        console.error('Error storing document:', error);
        throw error;
    }
}

export async function submitValidationRequest(account, studentDetails, universityAddress) {
    try {
        if (!studentDetails || !studentDetails.requestId) {
            throw new Error('Invalid student details. RequestId is required.');
        }
        if (!universityAddress) {
            throw new Error('University address is required.');
        }

        console.log('Submitting validation request for requestId:', studentDetails.requestId);
        console.log('Using University Address:', universityAddress);

        await educationMinistry.methods
            .submitValidationRequest(studentDetails.requestId, universityAddress)
            .send({ from: account });

        console.log('Validation request submitted successfully');
    } catch (error) {
        console.error('Error submitting validation request:', error);
        throw error;
    }
}

export async function getDocument(studentId) {
    try {
        if (!studentId) throw new Error('Student ID is required');
        
        const ipfsHash = await educationMinistry.methods.getDocument(studentId).call();
        return ipfsHash;
    } catch (error) {
        console.error('Error retrieving document:', error);
        throw error;
    }
}

export async function validateDocument(account, requestId, universityAddress) {
    try {
        if (!requestId) throw new Error('Request ID is required');
        if (!universityAddress) throw new Error('University address is required');

        await educationMinistry.methods
            .validateDocument(requestId, universityAddress)
            .send({ from: account });

        console.log('Document validated successfully');
    } catch (error) {
        console.error('Error validating document:', error);
        throw error;
    }
}

export async function getPendingValidationRequests() {
    try {
        const pendingRequests = await educationMinistry.methods.getPendingValidationRequests().call();

        console.log('Fetched pending validation requests:', pendingRequests);

        return pendingRequests.map(request => ({
            requestId: Number(request.requestId),
            universityAddress: request.universityAddress,
            studentDetails: JSON.parse(request.studentDetails), // ✅ Parse JSON back into an object
            isValidated: request.isValidated
        }));
    } catch (error) {
        console.error('Error fetching pending validation requests:', error);
        throw error;
    }
}

export async function validateDocumentAndNotifyUniversity(account, requestId, universityAddress) {
    try {
        const gasEstimate = await educationMinistry.methods
            .validateDocumentAndNotifyUniversity(requestId, universityAddress)
            .estimateGas({ from: account });

        // Explicitly convert BigInt to Number before performing operations
        const gasLimit = Math.floor(Number(gasEstimate) * 1.5);

        await educationMinistry.methods
            .validateDocumentAndNotifyUniversity(requestId, universityAddress)
            .send({ 
                from: account,
                gas: gasLimit
            });

        console.log('Document validated and university notified');
    } catch (error) {
        console.error('Error validating document and notifying university:', error);
        throw error;
    }
}

export async function getApprovedValidationRequests(universityAddress) {
    try {
        const requests = await educationMinistry.methods
            .getApprovedValidationRequests(universityAddress)
            .call();
        
        return requests.map(request => ({
            requestId: Number(request.requestId),
            universityAddress: request.universityAddress,
            studentDetails: JSON.parse(request.studentDetails), // Parse JSON string
            isValidated: request.isValidated,
            documentIssued: request.documentIssued || false // Ensure this field is returned
        }));
    } catch (error) {
        console.error('Error fetching approved validation requests:', error);
        throw error;
    }
}

export async function verifyStudent(studentId) {
    try {
        if (!studentId) {
            throw new Error("Student ID is required.");
        }

        // Fetch the actual IPFS hash from the smart contract
        const ipfsHash = await universityContract.methods.verifyStudentDocument(studentId).call();

        console.log("Retrieved IPFS Hash:", ipfsHash); // Debugging line

        if (!ipfsHash || ipfsHash === "") {
            throw new Error("Student document not found or IPFS hash is empty.");
        }

        // Construct the full IPFS link
        const ipfsLink = `https://ipfs.io/ipfs/${ipfsHash}`;

        // Return both ipfsHash and ipfsLink
        return { ipfsHash, ipfsLink };
    } catch (error) {
        console.error("❌ Error verifying student document:", error);
        throw error;
    }
}

export async function getApprovedEmployers() {
    try {
        const accounts = await web3.eth.getAccounts();
        const employerRequestCount = await educationMinistry.methods.employerRequestCount().call({ from: accounts[0] });

        const approvedEmployers = [];

        for (let i = 1; i <= employerRequestCount; i++) {
            const request = await educationMinistry.methods.employerRequests(i).call({ from: accounts[0] });
            if (request.approved) {
                approvedEmployers.push({
                    id: Number(request.id),
                    name: request.name,
                    company: request.company,
                    email: request.email,
                    cnic: request.cnic,
                    designation: request.designation,
                    purpose: request.purpose,
                    employerAddress: request.employerAddress
                });
            }
        }

        return approvedEmployers;
    } catch (error) {
        console.error('Error fetching approved employers:', error);
        throw error;
    }
}


export async function addUniversity(universityName, universityAddress) {
    try {
        const accounts = await web3.eth.getAccounts();
        const gasEstimate = await educationMinistry.methods
            .addUniversity(universityName, universityAddress)
            .estimateGas({ from: accounts[0] });

        const gasLimit = Math.floor(Number(gasEstimate) * 1.5);

        const receipt = await educationMinistry.methods
            .addUniversity(universityName, universityAddress)
            .send({ from: accounts[0], gas: gasLimit });

        console.log(`University added. Tx Hash: ${receipt.transactionHash}`);
        return receipt;
    } catch (error) {
        console.error('Error adding university:', error);
        throw error;
    }
}

export async function getApprovedUniversities() {
    try {
        const accounts = await web3.eth.getAccounts();
        const universities = await educationMinistry.methods.getApprovedUniversities().call({ from: accounts[0] });

        return universities.map(university => ({
            name: university.name,
            address: university.universityAddress // Correctly map the universityAddress field
        }));
    } catch (error) {
        console.error('Error fetching approved universities:', error);
        throw error;
    }
}

export async function updateUniversity(oldAddress, newAddress, newName) {
    try {
        const accounts = await web3.eth.getAccounts();
        const gasEstimate = await educationMinistry.methods
            .updateUniversity(oldAddress, newAddress, newName)
            .estimateGas({ from: accounts[0] });

        const gasLimit = Math.floor(Number(gasEstimate) * 1.5);

        const receipt = await educationMinistry.methods
            .updateUniversity(oldAddress, newAddress, newName)
            .send({ from: accounts[0], gas: gasLimit });

        console.log(`University updated. Tx Hash: ${receipt.transactionHash}`);
        return receipt;
    } catch (error) {
        console.error('Error updating university:', error);
        throw error;
    }   
}

export async function deleteUniversity(universityAddress) {
    try {
        const accounts = await web3.eth.getAccounts();
        const gasEstimate = await educationMinistry.methods
            .deleteUniversity(universityAddress)
            .estimateGas({ from: accounts[0] });

        const gasLimit = Math.floor(Number(gasEstimate) * 1.5);

        const receipt = await educationMinistry.methods
            .deleteUniversity(universityAddress)
            .send({ from: accounts[0], gas: gasLimit });

        console.log(`University deleted. Tx Hash: ${receipt.transactionHash}`);
        return receipt;
    } catch (error) {
        console.error('Error deleting university:', error);
        throw error;
    }
}