const { defineConfig } = require('cypress');
const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');
const fetch = require('node-fetch'); // ✅ FIX

module.exports = defineConfig({
  e2e: {
    setupNodeEvents(on, config) {

      on('task', {

        // ✅ FIXED URL checker (with proper timeout)
        async checkUrl(url) {
          try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 8000);

            const response = await fetch(url, {
              method: 'GET',
              signal: controller.signal
            });

            clearTimeout(timeout);

            return { status: response.status };

          } catch (err) {
            return { status: `Network Error: ${err.message}` };
          }
        },

        // ✅ Excel generator
        generateExcel({ fileName, data }) {
          const reportDir = 'cypress/reports';

          if (!fs.existsSync(reportDir)) {
            fs.mkdirSync(reportDir, { recursive: true });
          }

          const filePath = path.join(reportDir, fileName);

          const worksheet = xlsx.utils.json_to_sheet(data);
          const workbook = xlsx.utils.book_new();

          xlsx.utils.book_append_sheet(workbook, worksheet, 'Errors');
          xlsx.writeFile(workbook, filePath);

          console.log(`✅ Excel created: ${filePath}`);
          return filePath;
        },

        // ✅ Email sender
        async sendEmail({ filePath, recipient, subject }) {

          let transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
              user: process.env.EMAIL_USER,
              pass: process.env.EMAIL_PASS
            }
          });

          let mailOptions = {
            from: process.env.EMAIL_USER,
            to: recipient,
            subject: subject || 'Automation Report',
            text: 'Automation execution completed.',
            attachments: filePath && fs.existsSync(filePath)
              ? [{ filename: path.basename(filePath), path: filePath }]
              : []
          };

          try {
            const info = await transporter.sendMail(mailOptions);
            console.log('✅ Email sent:', info.response);
            return info.response;
          } catch (error) {
            console.error('❌ Email failed:', error.message);
            throw error;
          }
        }

      });
    },

    // ✅ IMPORTANT FIX for Jenkins
    baseUrl: process.env.BASE_URL || 'https://example.com'
  }
});