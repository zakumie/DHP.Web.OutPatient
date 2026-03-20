import { useCallback, useMemo } from 'react';
import config from 'config.json';
import { equal_string } from '../helpers/GlobalHelper';
import { User } from 'services/AdministrationService';
import { useSelector } from 'react-redux';
import { RootState } from 'reducers';

type Role = keyof typeof config.ROLES;

function check(role: Role, roles: string[]) {
    return roles.some(r => equal_string(config.ROLES[role], r));
}

export function useCheckUserRole<TRole extends Role>(): (role: TRole) => boolean;
export function useCheckUserRole<TRole extends Role>(role: TRole): boolean;
export function useCheckUserRole<TRole extends Role>(role?: TRole) {

    const user: User = useSelector((state: RootState) => state.auth.user);

    const checked = useMemo(() => {
        return role ? check(role, user.roleids) : false;
    }, [role])

    const checkUserRole = useCallback((name: Role) => {
        const has = check(name, user.roleids)
        return has;
    }, [user.roleids])

    return role ? checked : checkUserRole;

}

export function useCheckUserRoles<TRole extends Role>(roles: TRole[]) {
    
    const checkUserRole = useCheckUserRole();

    const canRoles = useMemo(() => {
        return roles.map(checkUserRole);
    }, [...roles, checkUserRole])

    return canRoles;

}
