const StudentContract = artifacts.require("StudentContract");
const UniversityContract = artifacts.require("UniversityContract");
const EducationMinistryContract = artifacts.require("EducationMinistryContract");

module.exports = async function (deployer, network, accounts) {
    // Deploy EducationMinistryContract first
    await deployer.deploy(EducationMinistryContract);
    const educationMinistryInstance = await EducationMinistryContract.deployed();

    // Deploy UniversityContract with the EducationMinistryContract address
    await deployer.deploy(UniversityContract, educationMinistryInstance.address);
    const universityInstance = await UniversityContract.deployed();

    // Deploy StudentContract with UniversityContract's address
    await deployer.deploy(StudentContract, universityInstance.address);

    console.log("Contracts deployed successfully!");
    console.log("EducationMinistryContract address:", educationMinistryInstance.address);
    console.log("UniversityContract address:", universityInstance.address);
    console.log("StudentContract address:", (await StudentContract.deployed()).address);
};