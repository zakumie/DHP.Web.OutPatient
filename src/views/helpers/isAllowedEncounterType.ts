import {Reference} from "../../services/ReferenceService";
import {HasUserPermission} from "../../helpers/GlobalHelper";
import EncounterService from "services/EncounterService";

/**
 * Show or hide particular encounter in the list by permission.
 * See the WIKI for more details: https://dev.azure.com/AlteaHealthcare/DHP/_wiki/wikis/DHP.wiki/206/Encounter-List-Permissions
 *
 * (!) Please, create separate permission for every encounter type.
 * (!) Avoid using single permission for several encounters to keep behaviour straight and obvious to everyone.
 * (!) The principle should be: one encounter, one separate permission.
 */
export function isAllowedEncounterType(encounterType: Reference, permissions?: string[]): boolean {
    if (isSerializedObject(encounterType?.text)) {
        const options = EncounterService.getEncounterOptions(encounterType?.text);

        if (options) {
            const viewPermission = options?.requiredPermissions?.view;
            const res = HasUserPermission(viewPermission, permissions);

            return res;
        }
    }

    return false;
}

function isSerializedObject(text: string): boolean {
    return text?.startsWith('{') && text?.endsWith('}');
}