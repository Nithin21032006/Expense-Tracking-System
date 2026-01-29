const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  /**
   * Send verification email
   * @param {string} to - Recipient email
   * @param {string} name - Recipient name
   * @param {string} code - Verification code
   * @returns {Promise}
   */
  async sendVerificationEmail(to, name, code) {
    const mailOptions = {
      from: process.env.SMTP_FROM || '"Expense Tracker" <noreply@expensetracker.com>',
      to,
      subject: 'Verify Your Email - Expense Tracker',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4f46e5;">Welcome to Expense Tracker!</h2>
          <p>Hello ${name},</p>
          <p>Thank you for registering. Please use the verification code below to verify your email address:</p>
          
          <div style="background-color: #f8fafc; padding: 20px; text-align: center; margin: 30px 0; border-radius: 8px;">
            <h1 style="color: #4f46e5; margin: 0; font-size: 32px; letter-spacing: 5px;">${code}</h1>
          </div>
          
          <p>This code will expire in 30 minutes.</p>
          
          <p>If you didn't create an account, please ignore this email.</p>
          
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;">
          
          <p style="color: #64748b; font-size: 14px;">
            © ${new Date().getFullYear()} Expense Tracker. All rights reserved.
          </p>
        </div>
      `
    };

    return this.transporter.sendMail(mailOptions);
  }

  /**
   * Send password reset email
   * @param {string} to - Recipient email
   * @param {string} name - Recipient name
   * @param {string} resetLink - Password reset link
   * @returns {Promise}
   */
  async sendPasswordResetEmail(to, name, resetLink) {
    const mailOptions = {
      from: process.env.SMTP_FROM || '"Expense Tracker" <noreply@expensetracker.com>',
      to,
      subject: 'Reset Your Password - Expense Tracker',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4f46e5;">Password Reset Request</h2>
          <p>Hello ${name},</p>
          <p>We received a request to reset your password. Click the button below to reset it:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetLink}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
              Reset Password
            </a>
          </div>
          
          <p style="color: #64748b; font-size: 14px;">
            Or copy and paste this link in your browser:<br>
            ${resetLink}
          </p>
          
          <p>This link will expire in 1 hour.</p>
          
          <p>If you didn't request a password reset, please ignore this email.</p>
          
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;">
          
          <p style="color: #64748b; font-size: 14px;">
            © ${new Date().getFullYear()} Expense Tracker. All rights reserved.
          </p>
        </div>
      `
    };

    return this.transporter.sendMail(mailOptions);
  }

  /**
   * Send monthly report email
   * @param {string} to - Recipient email
   * @param {string} name - Recipient name
   * @param {object} reportData - Monthly report data
   * @returns {Promise}
   */
  async sendMonthlyReport(to, name, reportData) {
    const mailOptions = {
      from: process.env.SMTP_FROM || '"Expense Tracker" <noreply@expensetracker.com>',
      to,
      subject: `Monthly Expense Report - ${reportData.month}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4f46e5;">Monthly Expense Report</h2>
          <p>Hello ${name},</p>
          <p>Here's your expense summary for <strong>${reportData.month}</strong>:</p>
          
          <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #1e293b; margin-top: 0;">Summary</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #64748b;">Total Expenses:</td>
                <td style="padding: 8px 0; text-align: right; font-weight: bold;">
                  ${reportData.total.toFixed(2)}
                </td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b;">Average Daily:</td>
                <td style="padding: 8px 0; text-align: right; font-weight: bold;">
                  ${reportData.averageDaily.toFixed(2)}
                </td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #64748b;">Total Transactions:</td>
                <td style="padding: 8px 0; text-align: right; font-weight: bold;">
                  ${reportData.transactionCount}
                </td>
              </tr>
            </table>
          </div>
          
          <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #1e293b; margin-top: 0;">Top Categories</h3>
            <table style="width: 100%; border-collapse: collapse;">
              ${reportData.topCategories.map(cat => `
                <tr>
                  <td style="padding: 8px 0; color: #64748b;">
                    <span style="display: inline-block; width: 12px; height: 12px; background-color: ${cat.color}; border-radius: 50%; margin-right: 8px;"></span>
                    ${cat.name}
                  </td>
                  <td style="padding: 8px 0; text-align: right; font-weight: bold;">
                    ${cat.amount.toFixed(2)} (${cat.percentage}%)
                  </td>
                </tr>
              `).join('')}
            </table>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${reportData.dashboardLink}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
              View Full Dashboard
            </a>
          </div>
          
          <p>Keep tracking your expenses to achieve your financial goals!</p>
          
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;">
          
          <p style="color: #64748b; font-size: 14px;">
            © ${new Date().getFullYear()} Expense Tracker. All rights reserved.<br>
            You're receiving this email because you subscribed to monthly reports.
          </p>
        </div>
      `
    };

    return this.transporter.sendMail(mailOptions);
  }
}

module.exports = new EmailService();