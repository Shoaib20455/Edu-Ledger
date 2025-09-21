import Web3 from 'web3';
import StudentContract from '../build/contracts/StudentContract.json' assert { type: 'json' };

const web3 = new Web3(Web3.givenProvider || 'http://localhost:7545');
const networkId = await web3.eth.net.getId();
const deployedNetwork = StudentContract.networks[networkId];
const studentContract = new web3.eth.Contract(
    StudentContract.abi,
    deployedNetwork && deployedNetwork.address
);

// Request degree verification
export async function requestDegreeVerification(account, studentDetails) {
    try {
        const stringifiedDetails = JSON.stringify(studentDetails);
        const universityAddress = studentDetails.universityAddress; // Extract universityAddress from studentDetails

        // Estimate gas (returns a BigInt)
        const gasEstimate = await studentContract.methods
            .requestDegreeVerification(stringifiedDetails, universityAddress) // Pass both arguments
            .estimateGas({ from: account });

        console.log('Estimated gas:', gasEstimate.toString()); // Convert BigInt to string for logging

        // Convert BigInt to Number and add 20% buffer
        const gasWithBuffer = Math.round(Number(gasEstimate) * 1.2);

        await studentContract.methods
            .requestDegreeVerification(stringifiedDetails, universityAddress) // Pass both arguments
            .send({ 
                from: account,
                gas: gasWithBuffer // Use the converted number
            });

        console.log('Degree verification requested successfully');
    } catch (error) {
        console.error('Error requesting degree verification:', error);
        throw error;
    }
}

export default studentContract;