import Web3 from 'web3';
import EducationMinistryContract from '../build/contracts/EducationMinistryContract.json' assert { type: 'json' };

const web3 = new Web3(Web3.givenProvider || 'http://localhost:7545');

// Middleware for university authentication
export const universityAuth = async (req, res, next) => {
    try {
        // Get university address from headers
        const universityAddress = req.headers['university-address'];
        
        if (!universityAddress) {
            return res.status(401).json({ 
                error: "University address required in headers (university-address)" 
            });
        }

        // Validate Ethereum address format
        if (!web3.utils.isAddress(universityAddress)) {
            return res.status(400).json({ 
                error: "Invalid Ethereum address format" 
            });
        }

        // Check if address is registered in EducationMinistryContract
        const networkId = await web3.eth.net.getId();
        const ministryContract = new web3.eth.Contract(
            EducationMinistryContract.abi,
            EducationMinistryContract.networks[networkId].address
        );
        
        // Use the universityAddress from headers instead of the hardcoded address
        const isRegistered = await ministryContract.methods
            .registeredUniversities(universityAddress)
            .call();

        if (!isRegistered) {
            return res.status(403).json({ 
                error: "University not registered with Education Ministry" 
            });
        }

        // Attach verified address to request
        req.universityAddress = universityAddress;
        next();
    } catch (error) {
        console.error('Authentication error:', error);
        res.status(500).json({ 
            error: "Authentication failed", 
            details: error.message 
        });
    }
};

// Middleware for Education Ministry admin authentication
export const ministryAdminAuth = async (req, res, next) => {
    try {
        const ministryOwner = req.headers['ministry-owner'];
        const networkId = await web3.eth.net.getId();
        
        const ministryContract = new web3.eth.Contract(
            EducationMinistryContract.abi,
            EducationMinistryContract.networks[networkId].address
        );

        // Get actual owner from contract
        const actualOwner = await ministryContract.methods.ministryOwner().call();
        
        if (!ministryOwner || ministryOwner.toLowerCase() !== actualOwner.toLowerCase()) {
            return res.status(403).json({ 
                error: "Only Education Ministry owner can perform this action" 
            });
        }

        req.ministryOwner = actualOwner;
        next();
    } catch (error) {
        console.error('Admin auth error:', error);
        res.status(500).json({ 
            error: "Admin authentication failed", 
            details: error.message 
        });
    }
};