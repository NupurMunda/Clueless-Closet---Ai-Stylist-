import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
}

class EmailService {
  private transporter: nodemailer.Transporter | null = null;
  private isDevelopment: boolean;

  constructor() {
    this.isDevelopment = env.NODE_ENV === 'development' || !env.SMTP_HOST;

    if (!this.isDevelopment && env.SMTP_HOST) {
      // Production mode with SMTP configuration
      this.transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465, // true for 465, false for other ports
        auth: {
          user: env.SMTP_USER,
          pass: env.SMTP_PASSWORD,
        },
      });
    }
  }

  private async sendEmail(options: EmailOptions): Promise<void> {
    if (this.isDevelopment || !this.transporter) {
      // Development mode: log email to console instead of sending
      console.log('\n=== EMAIL (Development Mode - Not Sent) ===');
      console.log('To:', options.to);
      console.log('Subject:', options.subject);
      console.log('Content:');
      console.log(options.text);
      console.log('==========================================\n');
      return;
    }

    try {
      // Production mode: send actual email
      await this.transporter.sendMail({
        from: env.SMTP_FROM,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
      });
      console.log(`✓ Email sent successfully to ${options.to}`);
    } catch (error) {
      // Log error but don't throw - we don't want to expose email delivery failures to users
      console.error('Failed to send email:', error);
    }
  }

  async sendPasswordResetEmail(
    email: string,
    resetToken: string,
    username: string
  ): Promise<void> {
    const resetUrl = `${env.FRONTEND_URL}/?token=${resetToken}&email=${encodeURIComponent(email)}`;

    const subject = 'Password Reset Request - Clueless Closet';

    const text = `Hi ${username},

You recently requested to reset your password for your Clueless Closet account.

Click the link below to reset your password:
${resetUrl}

This link will expire in 1 hour for security reasons.

If you didn't request a password reset, please ignore this email or contact support if you have concerns.

Thanks,
The Clueless Closet Team`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Password Reset Request</h2>
        <p>Hi ${username},</p>
        <p>You recently requested to reset your password for your Clueless Closet account.</p>
        <p>Click the button below to reset your password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}"
             style="background-color: #4CAF50; color: white; padding: 12px 24px;
                    text-decoration: none; border-radius: 4px; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p style="color: #666; font-size: 14px;">
          Or copy and paste this link into your browser:<br>
          <a href="${resetUrl}">${resetUrl}</a>
        </p>
        <p style="color: #999; font-size: 12px;">
          This link will expire in 1 hour for security reasons.
        </p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #666; font-size: 12px;">
          If you didn't request a password reset, please ignore this email or contact support if you have concerns.
        </p>
        <p style="color: #666; font-size: 12px;">
          Thanks,<br>
          The Clueless Closet Team
        </p>
      </div>
    `;

    await this.sendEmail({ to: email, subject, text, html });
  }

  async sendPasswordResetConfirmation(
    email: string,
    username: string
  ): Promise<void> {
    const subject = 'Password Reset Successful - Clueless Closet';

    const text = `Hi ${username},

Your password has been successfully reset for your Clueless Closet account.

If you didn't make this change, please contact support immediately at ${env.SMTP_FROM}.

Thanks,
The Clueless Closet Team`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Password Reset Successful</h2>
        <p>Hi ${username},</p>
        <p>Your password has been successfully reset for your Clueless Closet account.</p>
        <p style="color: #d32f2f; font-weight: bold;">
          If you didn't make this change, please contact support immediately.
        </p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #666; font-size: 12px;">
          Thanks,<br>
          The Clueless Closet Team
        </p>
      </div>
    `;

    await this.sendEmail({ to: email, subject, text, html });
  }
}

export const emailService = new EmailService();
