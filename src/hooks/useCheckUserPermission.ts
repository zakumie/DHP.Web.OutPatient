import { useCallback, useMemo } from 'react';
import { useGlobalContext } from './useCustomContexts';
import config from 'config.json';
import { HasUserPermission } from '../helpers/GlobalHelper';

type Permission = keyof typeof config.PERMISSIONS;

function check(permission: Permission, permissions?: string[]) {
  return HasUserPermission(config.PERMISSIONS[permission], permissions);
}

export function useCheckUserPermission<TPermission extends Permission>(): (permission: TPermission) => boolean;
export function useCheckUserPermission<TPermission extends Permission>(permission: TPermission): boolean;
export function useCheckUserPermission<TPermission extends Permission>(permission?: TPermission) {
  const globalInfo = useGlobalContext();
  const permissions = globalInfo?.Permissions;

  const checked = useMemo(() => {
    return permission ? check(permission, permissions) : false;
  }, [permission, permissions]);

  const checkUserPermission = useCallback((name: Permission) => {
    const has = check(name, permissions);
    return has;
  }, [permissions]);

  return permission ? checked : checkUserPermission;
}


export function useCheckUserPermissions<TPermission extends Permission>(permissions: TPermission[]) {
  const checkUserPermission = useCheckUserPermission();

  const canPermissions = useMemo(() => {
    return permissions.map(checkUserPermission);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...permissions, checkUserPermission]);

  return canPermissions;
}
