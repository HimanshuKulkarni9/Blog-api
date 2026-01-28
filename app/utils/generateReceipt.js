const PDFDocument = require('pdfkit');
const streamBuffers = require('stream-buffers');

exports.generateReceipt = async (donation) => {
  return new Promise((resolve, reject) => {

    // Create a new PDF document in memory
    const doc = new PDFDocument();
    const pdfBufferStream = new streamBuffers.WritableStreamBuffer({
      initialSize: 100 * 1024,   // 100 KB buffer size
      incrementAmount: 10 * 1024 // Increment by 10 KB
    });

    // Pipe the PDF content to the buffer stream
    doc.pipe(pdfBufferStream);

    // Format the amount in INR (Rupee format)
    const formattedAmount = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(donation.amount);

    // Add content to the PDF
    doc.fontSize(20).text("Donation Receipt", { align: "center" });
    doc.moveDown();
    doc.fontSize(14).text(`Name: ${donation.name}`);
    doc.text(`Amount: ${formattedAmount}`);
    doc.text(`Donation Type: ${donation.donationType}`);
    doc.text(`Payment ID: ${donation.paymentId}`);
    doc.text(`Date: ${new Date().toLocaleDateString()}`);
    doc.moveDown();
    doc.text("Thank you for your generous donation!", { align: "center" });

    // Finalize the PDF
    doc.end();

    // Wait for the PDF to finish generating
    pdfBufferStream.on('finish', () => {
      const pdfBuffer = pdfBufferStream.getContents();
      resolve(pdfBuffer); // Resolve the PDF buffer
    });

    pdfBufferStream.on('error', (err) => reject(err));
  });
};
