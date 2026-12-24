import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { hashPassword, verifyPassword } from '../../lib/password';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../lib/jwt';
import { conflict, unauthorized } from '../../lib/errors';
import { makeCode } from '../../lib/vat';
import { asyncHandler } from '../../lib/asyncHandler';
import { validate } from '../../middleware/validate';
import { authenticate, AuthRequest } from '../../middleware/auth';
import { authRateLimiter } from '../../middleware/rateLimit';
import { writeAuditLog } from '../../middleware/audit';

export const authRouter = Router();

const registerSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8).max(128),
    fullNameAr: z.string().min(2).max(120),
    fullNameEn: z.string().min(2).max(120),
    phone: z.string().min(8).max(20),
  }),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
});

const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(10),
  }),
});

authRouter.post(
  '/register',
  authRateLimiter,
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const { email, password, fullNameAr, fullNameEn, phone } = req.body;
    const normalizedEmail = email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) throw conflict('An account with this email already exists');

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        phone,
        passwordHash,
        fullNameAr,
        fullNameEn,
        role: 'PATIENT',
        patientProfile: {
          create: {
            fileNumber: makeCode('PT'),
            fullNameAr,
            fullNameEn,
            phone,
            email: normalizedEmail,
          },
        },
      },
      include: { patientProfile: true },
    });

    await writeAuditLog({
      userId: user.id,
      action: 'AUTH_REGISTER',
      entity: 'User',
      entityId: user.id,
      ipAddress: req.ip,
    });

    return res.status(201).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          fullNameAr: user.fullNameAr,
          fullNameEn: user.fullNameEn,
          role: user.role,
          patientId: user.patientProfile?.id ?? null,
        },
        accessToken: signAccessToken(user),
        refreshToken: signRefreshToken(user),
      },
    });
  }),
);

authRouter.post(
  '/login',
  authRateLimiter,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: { patientProfile: true, dentistProfile: true },
    });

    if (!user || !user.isActive) throw unauthorized('Invalid email or password');
    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) throw unauthorized('Invalid email or password');

    await writeAuditLog({
      userId: user.id,
      action: 'AUTH_LOGIN',
      entity: 'User',
      entityId: user.id,
      ipAddress: req.ip,
    });

    return res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          fullNameAr: user.fullNameAr,
          fullNameEn: user.fullNameEn,
          role: user.role,
          patientId: user.patientProfile?.id ?? null,
          dentistId: user.dentistProfile?.id ?? null,
        },
        accessToken: signAccessToken(user),
        refreshToken: signRefreshToken(user),
      },
    });
  }),
);

authRouter.post(
  '/refresh',
  validate(refreshSchema),
  asyncHandler(async (req, res) => {
    try {
      const payload = verifyRefreshToken(req.body.refreshToken);
      const user = await prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user || !user.isActive) throw unauthorized('Account not available');

      return res.json({
        success: true,
        data: {
          accessToken: signAccessToken(user),
          refreshToken: signRefreshToken(user),
        },
      });
    } catch {
      throw unauthorized('Invalid or expired refresh token');
    }
  }),
);

authRouter.get(
  '/me',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.sub },
      select: {
        id: true,
        email: true,
        phone: true,
        fullNameAr: true,
        fullNameEn: true,
        role: true,
        isActive: true,
        createdAt: true,
        patientProfile: true,
        dentistProfile: { include: { branch: true } },
      },
    });
    if (!user) throw unauthorized('User not found');
    return res.json({ success: true, data: user });
  }),
);
