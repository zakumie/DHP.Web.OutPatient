import { OnCallProviderStatus, ScheduledProviderStatus, StatusSortOrder, STATUS_PRIORITY, TimelineVariant } from 'types/onCall.types';
import { OnCallIncidentResponse } from 'slices/onCallApi';

/**
 * Returns true when any provider on the incident has a Spam status.
 */
export const isIncidentSpam = (incident: OnCallIncidentResponse): boolean =>
    incident.providers?.some(p => p.statuses?.some(s => s.status === OnCallProviderStatus.Spam)) ?? false;

interface ProviderWithStatuses {
    sortedStatuses: ScheduledProviderStatus[];
    fullName: string;
}

/**
 * Returns the sort priority for a status string.
 * Unknown statuses fall back to Notified-level priority.
 */
export const getStatusPriority = (status: OnCallProviderStatus): number =>
    STATUS_PRIORITY[status] ?? STATUS_PRIORITY[OnCallProviderStatus.Notified];

/**
 * Sorts statuses by priority (Closed → Responded → Acknowledged → Viewed → Notified),
 * then newest-first within the same priority level.
 */
export const sortStatuses = (statuses: ScheduledProviderStatus[]): ScheduledProviderStatus[] =>
    [...statuses].sort((a, b) => {
        const priorityDiff = getStatusPriority(a.status) - getStatusPriority(b.status);
        if (priorityDiff !== 0) return priorityDiff;
        return new Date(b.effectiveAt).getTime() - new Date(a.effectiveAt).getTime();
    });

/**
 * Sorts statuses by priority reversed (Notified → Viewed → Acknowledged → Responded → Closed),
 * then newest-first within the same priority level.
 * Used in the horizontal (Call Log) timeline variant.
 */
export const sortStatusesReversePriority = (statuses: ScheduledProviderStatus[]): ScheduledProviderStatus[] =>
    [...statuses].sort((a, b) => {
        const priorityDiff = getStatusPriority(b.status) - getStatusPriority(a.status);
        if (priorityDiff !== 0) return priorityDiff;
        return new Date(b.effectiveAt).getTime() - new Date(a.effectiveAt).getTime();
    });

/**
 * Returns the status sorter and provider ordering for a given timeline variant.
 * Horizontal: statuses sorted Notified-first, providers reversed (primary leftmost).
 * Vertical: statuses sorted Responded-first, providers in original escalation order.
 *
 * @param statusSortOrder Status sort direction:
 *   - 'desc' = highest-priority first (Closed → Notified)
 *   - 'asc'  = lowest-priority first (Notified → Closed)
 */
export const getTimelineSorters = (
    variant: TimelineVariant,
    statusSortOrder: StatusSortOrder,
) => ({
    sortStatuses: statusSortOrder === 'asc' ? sortStatusesReversePriority : sortStatuses,
    orderProviders: <T>(providers: T[]): T[] =>
        variant === 'horizontal' ? [...providers].reverse() : providers,
});

/**
 * Finds the single highest-priority status across all providers and resolves
 * the display provider to show alongside the badge.
 *
 * Priority: Closed (0) → Responded (1) → Acknowledged (2) → Viewed (3) → Notified (4).
 * Tie-break by newest timestamp.
 *
 * When multiple providers share the winning status, the returned provider
 * is the first-notified one (last in the API's descending-ScheduledDateTime array).
 */
export const findTopStatus = <T extends ProviderWithStatuses>(
    providers: T[],
): { provider: T; status: ScheduledProviderStatus } | null => {
    let best: { provider: T; status: ScheduledProviderStatus } | null = null;

    for (const provider of providers) {
        for (const status of provider.sortedStatuses) {
            if (!best) {
                best = { provider, status };
                continue;
            }
            const bPri = getStatusPriority(best.status.status);
            const sPri = getStatusPriority(status.status);
            if (sPri < bPri || (sPri === bPri && new Date(status.effectiveAt).getTime() > new Date(best.status.effectiveAt).getTime())) {
                best = { provider, status };
            }
        }
    }

    if (!best) return null;

    // Resolve display provider: first-notified among those sharing the winning status.
    // API order is descending by ScheduledDateTime, so last match = first-notified.
    const topStatus = best.status.status;
    const matching = providers.filter((p) =>
        p.sortedStatuses.some((s) => s.status === topStatus),
    );

    if (matching.length >= 2) {
        return { provider: matching.at(-1)!, status: best.status };
    }

    return best;
};
