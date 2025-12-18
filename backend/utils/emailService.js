const nodemailer = require('nodemailer');

// Create transporter - Configure for your email service
// For Gmail, you need to use App Passwords or enable "Less secure apps"
// For production, use services like SendGrid, Mailgun, or AWS SES
const createTransporter = () => {
    // Check if email config is available
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
        console.warn('⚠️  Email not configured. Notifications will be logged only.');
        return null;
    }

    return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });
};

// Validate email format
const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

// Send welcome email after registration
const sendWelcomeEmail = async (user) => {
    const transporter = createTransporter();

    if (!transporter) {
        console.log(`📧 [Would Send] Welcome email to ${user.email}`);
        return { success: true, simulated: true };
    }

    try {
        await transporter.sendMail({
            from: `"StoreBase" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
            to: user.email,
            subject: 'Welcome to StoreBase! 🎉',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h1 style="color: #6366f1;">Welcome to StoreBase!</h1>
                    </div>
                    <p>Hi ${user.name},</p>
                    <p>Thank you for joining StoreBase! Your self-hosted cloud storage is ready to use.</p>
                    <div style="background: #f3f4f6; padding: 20px; border-radius: 10px; margin: 20px 0;">
                        <h3>Your Account Details:</h3>
                        <p><strong>Email:</strong> ${user.email}</p>
                        <p><strong>Storage Limit:</strong> 5 GB</p>
                    </div>
                    <p>Start uploading your files and enjoy secure, private cloud storage!</p>
                    <div style="text-align: center; margin-top: 30px;">
                        <a href="${process.env.FRONTEND_URL}/dashboard" 
                           style="background: #6366f1; color: white; padding: 12px 30px; 
                                  text-decoration: none; border-radius: 8px; display: inline-block;">
                            Go to Dashboard
                        </a>
                    </div>
                    <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
                    <p style="color: #6b7280; font-size: 12px; text-align: center;">
                        © StoreBase - Self-Hosted Cloud Storage
                    </p>
                </div>
            `
        });
        console.log(`✅ Welcome email sent to ${user.email}`);
        return { success: true };
    } catch (error) {
        console.error('Failed to send welcome email:', error.message);
        return { success: false, error: error.message };
    }
};

// Send file upload notification
const sendUploadNotification = async (user, file) => {
    const transporter = createTransporter();

    if (!transporter) {
        console.log(`📧 [Would Send] Upload notification to ${user.email} for ${file.originalName}`);
        return { success: true, simulated: true };
    }

    try {
        await transporter.sendMail({
            from: `"StoreBase" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
            to: user.email,
            subject: `File Uploaded: ${file.originalName}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <h2 style="color: #6366f1;">📁 File Uploaded Successfully</h2>
                    <p>Hi ${user.name},</p>
                    <p>A new file has been uploaded to your StoreBase account:</p>
                    <div style="background: #f3f4f6; padding: 15px; border-radius: 10px; margin: 20px 0;">
                        <p><strong>File:</strong> ${file.originalName}</p>
                        <p><strong>Size:</strong> ${file.formattedSize}</p>
                        <p><strong>Type:</strong> ${file.mimeType}</p>
                    </div>
                    <a href="${process.env.FRONTEND_URL}/dashboard" 
                       style="color: #6366f1; text-decoration: none;">
                        View in Dashboard →
                    </a>
                </div>
            `
        });
        return { success: true };
    } catch (error) {
        console.error('Failed to send upload notification:', error.message);
        return { success: false, error: error.message };
    }
};

// Send storage warning email
const sendStorageWarning = async (user, percentage) => {
    const transporter = createTransporter();

    if (!transporter) {
        console.log(`📧 [Would Send] Storage warning to ${user.email} - ${percentage}% used`);
        return { success: true, simulated: true };
    }

    const isUrgent = percentage >= 90;

    try {
        await transporter.sendMail({
            from: `"StoreBase" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
            to: user.email,
            subject: isUrgent
                ? `⚠️ Storage Almost Full: ${percentage}% Used`
                : `Storage Warning: ${percentage}% Used`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <h2 style="color: ${isUrgent ? '#ef4444' : '#f59e0b'};">
                        ${isUrgent ? '⚠️' : '📊'} Storage ${isUrgent ? 'Almost Full' : 'Warning'}
                    </h2>
                    <p>Hi ${user.name},</p>
                    <p>Your StoreBase storage is ${percentage}% full.</p>
                    <div style="background: #f3f4f6; padding: 20px; border-radius: 10px; margin: 20px 0;">
                        <div style="background: #e5e7eb; height: 20px; border-radius: 10px; overflow: hidden;">
                            <div style="background: ${isUrgent ? '#ef4444' : '#f59e0b'}; 
                                        height: 100%; width: ${percentage}%;"></div>
                        </div>
                        <p style="margin-top: 10px; text-align: center;">
                            <strong>${percentage}%</strong> of storage used
                        </p>
                    </div>
                    ${isUrgent ? `
                        <p style="color: #ef4444;">
                            <strong>Action Required:</strong> Delete unnecessary files or upgrade your storage limit.
                        </p>
                    ` : `
                        <p>Consider cleaning up old files to free up space.</p>
                    `}
                    <a href="${process.env.FRONTEND_URL}/dashboard/trash" 
                       style="color: #6366f1; text-decoration: none;">
                        Manage Storage →
                    </a>
                </div>
            `
        });
        console.log(`✅ Storage warning sent to ${user.email}`);
        return { success: true };
    } catch (error) {
        console.error('Failed to send storage warning:', error.message);
        return { success: false, error: error.message };
    }
};

// Check and send storage warning if needed
const checkAndNotifyStorageLimit = async (user) => {
    const percentage = parseFloat(((user.storageUsed / user.storageLimit) * 100).toFixed(1));

    // Send warning at 80% and 90%
    if (percentage >= 80 && percentage < 85) {
        await sendStorageWarning(user, percentage);
    } else if (percentage >= 90 && percentage < 95) {
        await sendStorageWarning(user, percentage);
    } else if (percentage >= 95) {
        await sendStorageWarning(user, percentage);
    }

    return percentage;
};

module.exports = {
    isValidEmail,
    sendWelcomeEmail,
    sendUploadNotification,
    sendStorageWarning,
    checkAndNotifyStorageLimit
};
