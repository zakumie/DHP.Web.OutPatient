import {Reference} from "../../services/ReferenceService";
import {GlobalInfo} from "../../contexts/GlobalContext";
import {SelectOption} from "../../components/form/SelectControl";
import {isAllowedEncounterType} from "./isAllowedEncounterType";

/**
 * Show or hide particular encounter in the list by permission.
 * See the WIKI for more details: https://dev.azure.com/AlteaHealthcare/DHP/_wiki/wikis/DHP.wiki/206/Encounter-List-Permissions
 *
 * (!) Please, create separate permission for every encounter type.
 * (!) Avoid using single permission for several encounters to keep behaviour straight and obvious to everyone.
 * (!) The principle should be: one encounter, one separate permission.
 */
export function filterEncountersByGroupsAndPermissions(
    encounterTypeRef: Reference[],
    roleIds: string[],
    globalContext: GlobalInfo | undefined
): SelectOption[] {
    const permissions = globalContext?.Permissions?.map(permission => permission.toUpperCase()) ?? [];
    const selectOptions = encounterTypeRef
        .filter(encounterType => isAllowedEncounterType(encounterType, permissions))
        .sort(sortAscendingByOrderBy)
        .map(function(type): SelectOption {
            return { value: type.id.toString(), label: type.value };
        });

    return selectOptions;
}

function sortAscendingByOrderBy(a: Reference, b: Reference): number {
    if (!a.orderby) return 1;
    if (!b.orderby) return -1;
    return a.orderby - b.orderby;
}