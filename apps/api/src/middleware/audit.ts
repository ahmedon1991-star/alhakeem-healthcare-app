import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { logger } from '../config/logger';

interface AuditInput {
  userId?: string;
  action: string;
  entity: string;
  entityId?: string;
  ipAddress?: string;
  meta?: Record<string, unknown>;
}

export async function writeAuditLog(input: AuditInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: input.userId,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId,
        ipAddress: input.ipAddress,
        meta: input.meta as Prisma.InputJsonValue | undefined,
      },
    });
  } catch (err) {
    logger.warn('Failed to persist audit log', {
      action: input.action,
      entity: input.entity,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
