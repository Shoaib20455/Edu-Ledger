import { create } from 'ipfs-http-client';

// Configure IPFS client
const ipfs = create({
    host: process.env.IPFS_HOST || 'localhost', // Use environment variable or default
    port: process.env.IPFS_PORT || '5001',      // Use environment variable or default
    protocol: process.env.IPFS_PROTOCOL || 'http', // Use environment variable or default
});

/**
 * Uploads a file to IPFS and returns the CID (Content Identifier) and original file name.
 * @param {Buffer|Uint8Array} fileContent - The content of the file to upload.
 * @param {string} fileName - The original name of the file.
 * @returns {Promise<{ipfsHash: string, fileName: string}>} - An object containing the IPFS hash and file name.
 * @throws {Error} - If the file content is invalid or the upload fails.
 */
export async function addFile(fileContent, fileName) {
    try {
        // Validate file content
        if (!fileContent || !(fileContent instanceof Buffer || fileContent instanceof Uint8Array)) {
            throw new Error('Invalid file content. Expected a Buffer or Uint8Array.');
        }

        // Upload file to IPFS
        const { cid } = await ipfs.add(fileContent);

        console.log(`✅ File uploaded to IPFS: CID = ${cid.toString()}, Original Name = ${fileName}`);

        return { ipfsHash: cid.toString(), fileName }; // Return both CID and file name
    } catch (error) {
        console.error('❌ Error uploading file to IPFS:', error);
        throw new Error(`Failed to upload file to IPFS: ${error.message}`);
    }
}

/**
 * Retrieves a file from IPFS using its hash.
 * @param {string} ipfsHash - The IPFS hash (CID) of the file to retrieve.
 * @returns {Promise<Buffer>} - The content of the file as a Buffer.
 * @throws {Error} - If the file retrieval fails.
 */
export async function getFile(ipfsHash) {
    try {
        const fileContent = [];

        // Retrieve file content from IPFS
        for await (const chunk of ipfs.cat(ipfsHash)) {
            fileContent.push(chunk);
        }

        return Buffer.concat(fileContent); // Return binary content
    } catch (error) {
        console.error('❌ Error retrieving file from IPFS:', error);
        throw new Error(`Failed to retrieve file from IPFS: ${error.message}`);
    }
}
