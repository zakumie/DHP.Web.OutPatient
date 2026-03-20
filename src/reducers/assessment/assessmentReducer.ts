import { AssessmentCode, Modifier } from "types/assessment.types";
import { guidEmpty } from "../../constants/globalConstants";

export function getAssessmentCodeIndex(state: any, encounterId: string, code: string): number {
    return state.state[encounterId].assessmentCodes.findIndex((c: AssessmentCode) => c.code == code);
}

export function addModifierToAssessmentCode(
    state: any,
    encounterId: string,
    cpt: AssessmentCode,
    modifierCode: string,
    assessmentCodeId?: string,
) {
    const indexOfTargetCode = getAssessmentCodeIndex(state, encounterId, cpt.code);
    const modifierCodes = cpt.modifiers?.map((mod: Modifier) => mod.modifierCode);
    const id = assessmentCodeId ?? guidEmpty;
    if (!modifierCodes?.includes(modifierCode)) {
        const newModifier: Modifier = {
            assessmentCodeId: id,
            modifierCode: modifierCode,
            status: null,
            note: null
        };
        const newModifiers = [
            ...(state.state[encounterId].assessmentCodes[indexOfTargetCode].modifiers || []),
            newModifier
        ];
        state.state[encounterId].assessmentCodes[indexOfTargetCode].modifiers = newModifiers;
        state.state[encounterId].assessmentCodes = [...state.state[encounterId].assessmentCodes];
        state.state[encounterId] = {
            ...state.state[encounterId],
            modifiersAdded: [
                ...state.state[encounterId].modifiersAdded,
                {
                    code: cpt.code,
                    modifier: newModifier
                }
            ]
        };
    }
}

export function removeModifierFromAssessmentCode(
    state: any,
    encounterId: string,
    cpt: AssessmentCode,
    modifierCode: string
) {
    const indexOfTargetCode = getAssessmentCodeIndex(state, encounterId, cpt.code);
    const modifierCodes = cpt.modifiers?.map((mod: Modifier) => mod.modifierCode);
    if (modifierCodes?.includes(modifierCode)) {
        const newModifiers = state.state[encounterId].assessmentCodes[indexOfTargetCode].modifiers?.filter((m: Modifier) => m.modifierCode != modifierCode)!;
        state.state[encounterId].assessmentCodes[indexOfTargetCode].modifiers = newModifiers;
        state.state[encounterId].assessmentCodes = [...state.state[encounterId].assessmentCodes];
        state.state[encounterId] = {
            ...state.state[encounterId],
            modifiersDeleted: [
                ...state.state[encounterId].modifiersDeleted,
                {
                    code: cpt.code,
                    modifierCode: modifierCode
                }
            ]
        };
    }
}

export function handleModifier(
    state: any,
    encounterId: string,
    cpt: AssessmentCode,
    modifierCode: string,
    shouldAdd: boolean,
    assessmentCodeId?: string
) {
    if (shouldAdd) {
        addModifierToAssessmentCode(state, encounterId, cpt, modifierCode, assessmentCodeId);
    } else {
        removeModifierFromAssessmentCode(state, encounterId, cpt, modifierCode);
    }
} 