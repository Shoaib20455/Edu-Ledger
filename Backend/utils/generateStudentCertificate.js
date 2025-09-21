import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

export function generateStudentCertificate(studentDetails) {
    return new Promise((resolve, reject) => {
        try {
            // Validate required fields
            const requiredFields = ['firstName', 'lastName', 'rollNo', 'universityAddress', 'degree', 'dob', 'email'];
            for (const field of requiredFields) {
                if (!studentDetails[field]) {
                    throw new Error(`Missing required field: ${field}`);
                }
            }

            const doc = new PDFDocument({ size: 'A4', margin: 50 });
            const fileName = `certificate_${studentDetails.rollNo}.pdf`;
            const filePath = path.join('documents', fileName);

            // Create the 'documents' directory if it doesn't exist
            if (!fs.existsSync('documents')) {
                fs.mkdirSync('documents');
            }

            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            // Add a decorative border
            doc.rect(30, 30, 535, 780).lineWidth(2).stroke();

            // Header Section
            doc.fontSize(28).font('Helvetica-Bold').text('Degree Verification Certificate', { align: 'center' });
            doc.moveDown(1);

            // Subheader
            doc.fontSize(18).font('Helvetica').text('This certificate is awarded to:', { align: 'center' });
            doc.moveDown(2);

            // Decorative Line
            doc.moveTo(50, doc.y).lineTo(550, doc.y).lineWidth(1).stroke();
            doc.moveDown(1.5);

            // Student Details Section
            doc.fontSize(16).font('Helvetica-Bold').text('Student Information:', { align: 'left' });
            doc.moveDown(0.5);

            doc.fontSize(14).font('Helvetica');
            doc.text(`Name: ${studentDetails.firstName} ${studentDetails.lastName}`, { align: 'left' });
            doc.text(`Roll No: ${studentDetails.rollNo}`, { align: 'left' });
            doc.text(`University: ${studentDetails.universityAddress}`, { align: 'left' });
            doc.text(`Degree: ${studentDetails.degree}`, { align: 'left' });
            doc.text(`Date of Birth: ${studentDetails.dob}`, { align: 'left' });
            doc.text(`Email: ${studentDetails.email}`, { align: 'left' });
            doc.moveDown(2);

            // Decorative Line
            doc.moveTo(50, doc.y).lineTo(550, doc.y).lineWidth(1).stroke();
            doc.moveDown(1.5);

            // Certification Statement
            doc.fontSize(14).font('Helvetica').text(
                'This is to certify that the above-mentioned student has successfully ' +
                'completed the degree and is officially verified by the Education Ministry.',
                { align: 'justify', indent: 30 }
            );
            doc.moveDown(3);

            // Signature and Seal Section
            doc.fontSize(14).font('Helvetica-Bold').text('Authorized Signatory:', { align: 'left' });
            doc.moveDown(0.5);
            doc.text('_______HEC___________________', 50, doc.y);
            
            doc.moveDown(2);


            // Footer Section
            doc.moveDown(4);
            doc.fontSize(10).font('Helvetica-Oblique').text(
                'This is an electronically generated document and does not require a physical signature.',
                { align: 'center' }
            );

            // Finalize the document
            doc.end();

            stream.on('finish', () => resolve(filePath));
            stream.on('error', (err) => reject(err));
        } catch (error) {
            reject(error);
        }
    });
}