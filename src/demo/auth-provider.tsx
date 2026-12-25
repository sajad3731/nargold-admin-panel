// Stands in for the Keycloak provider: always signed in, with every role.
import { useMemo } from 'react';

import { DOMAIN } from '@/auth/roles';
import { PERM } from '@/auth/permissions.generated';
import { AuthContext } from '@/auth/context/auth-context';

const USER = {
  sub: '00000000-0000-4000-8000-000000000000',
  name: 'Demo Admin',
  preferred_username: 'demo.admin',
  given_name: 'Demo',
  family_name: 'Admin',
  email: 'demo.admin@example.com',
  email_verified: true,
  realm_access: { roles: [] },
};

const ROLES = [...Object.values(DOMAIN), ...Object.values(PERM)] as string[];

const noop = () => {};
const resolved = async () => {};

export function DemoAuthProvider({ children }: { children: React.ReactNode }) {
  const value = useMemo(
    () => ({
      user: USER as any,
      roles: ROLES,
      accessToken: 'demo',
      loading: false,
      authenticated: true,
      unauthenticated: false,
      checkUserSession: resolved,
      login: noop,
      updateToken: resolved,
      // Nothing to sign out of: start the demo over.
      logout: () => window.location.assign('/'),
    }),
    []
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
