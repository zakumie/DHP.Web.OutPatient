import {Reference} from "../../services/ReferenceService";
import {SelectOption} from "../../components/form/SelectControl";
import {SelectRenderOption} from "../../components/form/SelectStyledDropdown";
import EncounterService, { Encounter } from "services/EncounterService";
import InfoIcon from '@mui/icons-material/Info';
import Tooltip from '@mui/material/Tooltip';

export function applyTimeRestrictionsToOptions (
    options: SelectOption[],
    encounters: Reference[],
    mostRecentSignedEncounters: Encounter[],
): SelectRenderOption[] {
    return options.map(option => {
        const encounter = encounters.find(e => e.id.toString() === option?.value?.toString());

        if (!encounter) {
            return option;
        }

        const encounterOptions = EncounterService.getEncounterOptions(encounter.text);

        if (!encounterOptions?.waitingPeriodDaysAfterNoteSign) {
            return option;
        }

        const waitingPeriodDays = encounterOptions.waitingPeriodDaysAfterNoteSign;
        const recentSignedEncounter = mostRecentSignedEncounters.find(
            e => e.encounterTypeRefId === Number(option.value)
        );

        if (!recentSignedEncounter || !recentSignedEncounter.signedDate) {
            return option;
        }

        const mostRecentDate = recentSignedEncounter.signedDate instanceof Date 
            ? recentSignedEncounter.signedDate 
            : new Date(recentSignedEncounter.signedDate);
        const today = new Date();

        // Calculate the date it will be available again
        const availableDate = new Date(mostRecentDate);
        availableDate.setDate(availableDate.getDate() + waitingPeriodDays);

        if (today >= availableDate) {
            return option;
        }

        return markOptionAsDisabled(option, availableDate, waitingPeriodDays);
    });
}

/**
 * Marks an option as disabled with formatted date and tooltip
 */
export function markOptionAsDisabled(
    option: SelectOption,
    availableDate: Date,
    waitingPeriodDays: number
): SelectRenderOption {
    const formattedDate = availableDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });

    return {
        ...option,
        disabled: true,
        renderLabel: (
            <>
                <span style={{ pointerEvents: 'auto', opacity: 0.5, cursor: 'not-allowed' }}>
                    {option.label} (available from {formattedDate})
                </span>
                <Tooltip
                    title={`Limited to one every ${waitingPeriodDays} days per patient.`}
                    placement="left"
                >
                    <InfoIcon fontSize="small" style={{ marginLeft: '5px', verticalAlign: 'middle', cursor: 'help' }} />
                </Tooltip>
            </>
        ),
    };
}