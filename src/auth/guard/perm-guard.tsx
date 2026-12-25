import type { Permission } from '@/auth/permissions.generated';

import { AccessForbidden } from '@/pages/error/403';

import { useRoles } from '@/auth/context/use-roles';

// ----------------------------------------------------------------------
// Routing-level guard keyed to a *specific* endpoint permission, not the domain
// composite. Use this when a route must check the exact permission it depends on
// so that, e.g., a user who only holds a write role in a domain cannot open a
// read-only page. The denied user never mounts the page and sees the 403.
//
//   {
//     path: paths.content.articles.root,
//     element: (
//       <PermGuard perm={PERM.searchCoinArticlesApiV1AdminContentArticlesGet}>
//         <CoinArticlesPage />
//       </PermGuard>
//     ),
//   }
//
// Pass `anyOf` / `allOf` for routes that need a combination of permissions.

type PermGuardProps = {
  /** Single permission that must be held. */
  perm?: Permission;
  /** At least one of these must be held. */
  anyOf?: Permission[];
  /** All of these must be held. */
  allOf?: Permission[];
  children: React.ReactNode;
};

export const PermGuard: React.FC<PermGuardProps> = ({ perm, anyOf, allOf, children }) => {
  const { can, canAny, canAll } = useRoles();

  const allowed =
    (perm ? can(perm) : true) && (anyOf ? canAny(anyOf) : true) && (allOf ? canAll(allOf) : true);

  if (!allowed) return <AccessForbidden />;

  return <>{children}</>;
};
