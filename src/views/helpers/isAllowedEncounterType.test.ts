import { isAllowedEncounterType } from './isAllowedEncounterType';
import { Reference } from "../../services/ReferenceService";

describe('isAllowedEncounterType()', () => {
    const permissionLong = '38B46F48-F66B-49C7-B869-CCC24B65C3BE';
    const permissionSort = '38BBE';
    const encounterType2: Reference = {
        id: 1,
        type: 'type',
        value: 'Acute Care',
        text: `{"requiredPermissions":{"view":"${permissionLong}"}}`,
        orderby: 2,
        parentid: null,
    }
    const permissions: string[] = [permissionSort];
    const permissionsEmpty: string[] = [];

    it('should return true if text field contains allowed permission', () => {
        expect(isAllowedEncounterType(encounterType2, permissions)).toBe(true);
    });

    it('should return false if text field contains not allowed permission', () => {
        expect(isAllowedEncounterType(encounterType2, permissionsEmpty)).toBe(false);
    });
});