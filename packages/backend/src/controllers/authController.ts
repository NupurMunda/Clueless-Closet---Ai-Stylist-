import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User.js';
import { config } from '../config/env.js';
import { RegisterRequest, LoginRequest } from '@clueless-closet/shared';
import { emailService } from '../services/emailService.js';

export const authController = {
  async register(req: Request<{}, {}, RegisterRequest>, res: Response) {
    try {
      const { username, email, password } = req.body;

      // Validation
      if (!username || !email || !password) {
        return res.status(400).json({ error: 'Username, email, and password are required' });
      }

      if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters' });
      }

      // Check if user already exists
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        return res.status(409).json({ error: 'Email already registered' });
      }

      // Create user
      const user = await UserModel.create(username, email, password);

      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        config.jwtSecret,
        { expiresIn: '7d' }
      );

      // Set HTTP-only cookie
      // Use 'none' for cross-site requests in production (frontend and backend on different domains)
      const isProduction = config.nodeEnv === 'production';
      res.cookie('token', token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      res.status(201).json({
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
        },
        token,
      });
    } catch (error: any) {
      console.error('Register error:', error);
      res.status(500).json({ error: 'Registration failed' });
    }
  },

  async login(req: Request<{}, {}, LoginRequest>, res: Response) {
    try {
      const { email, password } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      // Find user
      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Verify password
      const isValid = await UserModel.verifyPassword(user, password);
      if (!isValid) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        config.jwtSecret,
        { expiresIn: '7d' }
      );

      // Set HTTP-only cookie
      // Use 'none' for cross-site requests in production (frontend and backend on different domains)
      const isProduction = config.nodeEnv === 'production';
      res.cookie('token', token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      res.json({
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
        },
        token,
      });
    } catch (error: any) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Login failed' });
    }
  },

  async me(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;

      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await UserModel.findById(userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({ user });
    } catch (error: any) {
      console.error('Get user error:', error);
      res.status(500).json({ error: 'Failed to get user' });
    }
  },

  async logout(req: Request, res: Response) {
    // Clear cookie with same options it was set with
    const isProduction = config.nodeEnv === 'production';
    res.clearCookie('token', {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
    });
    res.json({ message: 'Logged out successfully' });
  },

  async forgotPassword(req: Request, res: Response) {
    try {
      const { email } = req.body;

      // Validation
      if (!email || typeof email !== 'string') {
        return res.status(400).json({ error: 'Email is required' });
      }

      // Check if user exists
      const user = await UserModel.findByEmail(email);

      if (user) {
        // User exists - create reset token and send email
        const resetToken = await UserModel.createPasswordResetToken(email);

        if (resetToken) {
          // Send password reset email
          await emailService.sendPasswordResetEmail(
            email,
            resetToken,
            user.username
          );
        }
      }

      // IMPORTANT: Always return the same success message regardless of whether
      // the email exists or not (prevents email enumeration attacks)
      res.json({
        message: 'If that email is registered, you will receive a password reset link shortly.',
      });
    } catch (error: any) {
      console.error('Forgot password error:', error);
      // Still return success message even on error to prevent information leakage
      res.json({
        message: 'If that email is registered, you will receive a password reset link shortly.',
      });
    }
  },

  async resetPassword(req: Request, res: Response) {
    try {
      const { email, token, newPassword } = req.body;

      // Validation
      if (!email || !token || !newPassword) {
        return res.status(400).json({
          error: 'Email, token, and new password are required',
        });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({
          error: 'Password must be at least 6 characters',
        });
      }

      // Verify the reset token
      const user = await UserModel.verifyResetToken(email, token);

      if (!user) {
        return res.status(400).json({
          error: 'Invalid or expired reset token',
        });
      }

      // Reset the password
      const success = await UserModel.resetPassword(email, newPassword);

      if (!success) {
        return res.status(500).json({
          error: 'Failed to reset password',
        });
      }

      // Send confirmation email
      await emailService.sendPasswordResetConfirmation(email, user.username);

      res.json({
        message: 'Password reset successfully. You can now login with your new password.',
      });
    } catch (error: any) {
      console.error('Reset password error:', error);
      res.status(500).json({ error: 'Failed to reset password' });
    }
  },
};
