import { describe, expect, it } from 'vitest';
import { assertActiveAdminWithRole, hasAllowedRole, type AdminSession } from '@/lib/auth/roles';
import { AppError } from '@/lib/errors';

const ownerSession: AdminSession = {
  userId: 'u-1',
  email: 'owner@example.com',
  fullName: 'Owner User',
  role: 'OWNER',
  isActive: true,
};

const opsSession: AdminSession = {
  userId: 'u-2',
  email: 'ops@example.com',
  fullName: 'Ops User',
  role: 'OPERATIONS',
  isActive: true,
};

const deactivatedSession: AdminSession = {
  userId: 'u-3',
  email: 'disabled@example.com',
  fullName: 'Disabled User',
  role: 'ADMIN',
  isActive: false,
};

describe('RBAC session and role guards', () => {
  it('rejects unauthenticated null sessions with 401', () => {
    expect(() => assertActiveAdminWithRole(null)).toThrow(AppError);
    try {
      assertActiveAdminWithRole(null);
    } catch (err) {
      expect((err as AppError).statusCode).toBe(401);
    }
  });

  it('rejects deactivated admin profiles even with ADMIN/OWNER role', () => {
    expect(() => assertActiveAdminWithRole(deactivatedSession, ['ADMIN', 'OWNER'])).toThrow(
      AppError,
    );
    try {
      assertActiveAdminWithRole(deactivatedSession, ['ADMIN', 'OWNER']);
    } catch (err) {
      expect((err as AppError).statusCode).toBe(403);
    }
  });

  it('prevents OPERATIONS privilege escalation into ADMIN/OWNER actions', () => {
    expect(hasAllowedRole('OPERATIONS', ['OWNER', 'ADMIN'])).toBe(false);
    expect(() => assertActiveAdminWithRole(opsSession, ['OWNER', 'ADMIN'])).toThrow(AppError);
    expect(assertActiveAdminWithRole(ownerSession, ['OWNER'])).toEqual(ownerSession);
  });
});
