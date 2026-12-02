import { AppError } from '@/lib/errors';

export const ADMIN_ROLES = ['OWNER', 'ADMIN', 'OPERATIONS'] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export interface AdminSession {
  userId: string;
  email: string | null;
  fullName: string;
  role: AdminRole;
  isActive: boolean;
}

export function hasAllowedRole(role: AdminRole, allowedRoles: readonly AdminRole[]): boolean {
  return allowedRoles.includes(role);
}

export function assertActiveAdminWithRole(
  session: AdminSession | null,
  allowedRoles: readonly AdminRole[] = ADMIN_ROLES,
): AdminSession {
  if (!session) {
    throw new AppError({
      code: 'UNAUTHENTICATED',
      statusCode: 401,
      safeMessage: 'Authentication required.',
    });
  }

  if (!session.isActive) {
    throw new AppError({
      code: 'FORBIDDEN',
      statusCode: 403,
      safeMessage: 'Your administrator account is deactivated.',
    });
  }

  if (!hasAllowedRole(session.role, allowedRoles)) {
    throw new AppError({
      code: 'FORBIDDEN',
      statusCode: 403,
      safeMessage: 'You do not have permission to perform this action.',
    });
  }

  return session;
}
