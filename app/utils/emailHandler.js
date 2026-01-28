const nodemailer = require("nodemailer");
const fs = require('fs');
const path = require('path');
const { generateReceipt } = require("./generateReceipt");

// Load HTML file from templates
const loadTemplate = (templateName, data) => {
  const filePath = path.join(__dirname, `./templates/${templateName}.html`);
  let html = fs.readFileSync(filePath, 'utf8');

  // Replace placeholders with actual data
  Object.keys(data).forEach(key => {
    html = html.replace(new RegExp(`{{${key}}}`, 'g'), data[key]);
  });

  return html;
};

exports.sendNewPostEmail = async (emails, postTitle) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      port: 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });


    const mailOptions = {
      from: "casoji6215@jarars.com",
      to: emails.join(", "),
      subject: `New Post: ${postTitle}`,
      text: `Hello,\n\nA new post has been published on our site:\n\n${postTitle}\n\n\nStay tuned for more updates!`,
    };

    await transporter.sendMail(mailOptions);
  } catch (err) {
    console.error("Error sending post email:", err);
  }
};

exports.sendResetEmail = async (email, resetToken) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      port: 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const resetLink = `${process.env.APP_URL}/reset-password/${resetToken}`;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Password Reset Request",
      text: `Hello,\n We received a request to reset your password. Please click the following link to reset your password:\n\n${resetLink}\n\nIf you did not request this change, you can ignore this email.`,
    };

    await transporter.sendMail(mailOptions);
  } catch (err) {
    console.error("Error sending reset email:", err);
  }
};

exports.sendReceiptEmail = async (email, donation) => {
  try {

    const transporter = nodemailer.createTransport({
      service: "gmail",
      port: 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Donation Receipt',
      html: `
              <h3>Thank you for your generous donation!</h3>
              <p><strong>Name:</strong> ${donation.name}</p>
              <p><strong>Amount:</strong> ₹${donation.amount}</p>
              <p><strong>Receipt ID:</strong> ${donation._id}</p>
          `,
    };

    await transporter.sendMail(mailOptions);
  } catch (err) {
    console.error('Error sending receipt email:', err);
  }
};


// Send email function
exports.sendEmail = async (to, subject, templateName, data) => {
  try {

    const transporter = nodemailer.createTransport({
      service: "gmail",
      port: 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
    const htmlContent = loadTemplate(templateName, data);

    const mailOptions = {
      from: '"DAVKT Support" <support@example.com>',
      to,
      subject,
      html: htmlContent
    };

    await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to ${to}`);
  } catch (error) {
    console.error(`Error sending email to ${to}:`, error.message);
  }
};


exports.sendEmailDonation = async (to, subject, templateName, data, donation) => {
  try {
    // Generate PDF receipt in memory
    const pdfBuffer = await generateReceipt(donation);

    // Create the email transport configuration
    const transporter = nodemailer.createTransport({
      service: "gmail",
      port: 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Generate HTML content using the template
    const htmlContent = loadTemplate(templateName, data);

    // Prepare mail options with the PDF as an attachment
    const mailOptions = {
      from: '"DAVKT Support" <support@example.com>',
      to,
      subject,
      html: htmlContent,
      attachments: [
        {
          filename: `Donation_Receipt_${donation.paymentId}.pdf`,
          content: pdfBuffer, 
          encoding: 'base64',
        },
      ],
    };

    // Send the email with the attached PDF receipt
    await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to ${to}`);
  } catch (error) {
    console.error(`Error sending email to ${to}:`, error.message);
  }
};
