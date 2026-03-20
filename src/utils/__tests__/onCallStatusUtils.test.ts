import {
    getStatusPriority,
    sortStatuses,
    sortStatusesReversePriority,
    getTimelineSorters,
    findTopStatus,
} from '../onCallStatusUtils';
import { OnCallProviderStatus, ScheduledProviderStatus } from 'types/onCall.types';

/** Shorthand for creating a status entry (mirrors API shape: { effectiveAt, status }). */
const s = (status: OnCallProviderStatus, effectiveAt: string): ScheduledProviderStatus => ({
    status,
    effectiveAt,
});

/**
 * Creates a provider with pre-sorted statuses.
 * Input `statuses` mirrors the raw API `provider.statuses` array;
 * output `sortedStatuses` is what the app passes after sorting.
 */
const provider = (fullName: string, statuses: ScheduledProviderStatus[]) => ({
    fullName,
    sortedStatuses: sortStatuses(statuses),
});

const { Notified, Viewed, Responded, Closed, Acknowledged } = OnCallProviderStatus;

describe('onCallStatusUtils', () => {
    describe('getStatusPriority', () => {
        it('returns 0 for Closed', () => expect(getStatusPriority(Closed)).toBe(0));
        it('returns 1 for Responded', () => expect(getStatusPriority(Responded)).toBe(1));
        it('returns 2 for Acknowledged', () => expect(getStatusPriority(Acknowledged)).toBe(2));
        it('returns 3 for Viewed', () => expect(getStatusPriority(Viewed)).toBe(3));
        it('returns 4 for Notified', () => expect(getStatusPriority(Notified)).toBe(4));
        it('defaults to Notified (4) for unknown statuses', () => expect(getStatusPriority('SomethingElse' as OnCallProviderStatus)).toBe(4));
    });

    describe('sortStatuses', () => {
        it('sorts by priority: Closed → Responded → Acknowledged → Viewed → Notified', () => {
            const input = [
                s(Notified, '2026-02-26T09:45:33.397'),
                s(Acknowledged, '2026-02-26T09:45:37.000'),
                s(Viewed, '2026-02-26T09:45:39.747'),
                s(Responded, '2026-02-26T09:45:43.58'),
                s(Closed, '2026-02-26T09:50:00.000'),
            ];
            const result = sortStatuses(input);
            expect(result.map((x) => x.status)).toEqual([
                Closed, Responded, Acknowledged, Viewed, Notified,
            ]);
        });

        it('sorts newest-first within the same priority (multiple Notified events)', () => {
            // Mirrors a provider who got re-notified multiple times (e.g. Van Tinh, Bui)
            const input = [
                s(Notified, '2026-03-02T19:16:14.623'),
                s(Notified, '2026-03-02T19:19:15.4'),
                s(Notified, '2026-03-02T19:22:16.403'),
            ];
            const result = sortStatuses(input);
            expect(result.map((x) => x.effectiveAt)).toEqual([
                '2026-03-02T19:22:16.403',
                '2026-03-02T19:19:15.4',
                '2026-03-02T19:16:14.623',
            ]);
        });

        it('handles mixed priorities with multiple same-priority entries', () => {
            const input = [
                s(Notified, '2026-03-02T18:52:20.147'),
                s(Notified, '2026-03-02T18:59:41.053'),
                s(Viewed, '2026-03-03T02:43:24.98'),
                s(Responded, '2026-03-03T02:43:35.747'),
            ];
            const result = sortStatuses(input);
            expect(result[0].status).toBe(Responded);
            expect(result[1].status).toBe(Viewed);
            expect(result.slice(2).every((x) => x.status === Notified)).toBe(true);
        });

        it('does not mutate the original array', () => {
            const input = [
                s(Notified, '2026-03-02T18:57:29.277'),
                s(Responded, '2026-03-03T07:19:47.347'),
            ];
            const copy = [...input];
            sortStatuses(input);
            expect(input).toEqual(copy);
        });

        it('returns empty array for empty input', () => {
            expect(sortStatuses([])).toEqual([]);
        });
    });

    describe('sortStatusesReversePriority', () => {
        it('sorts by reversed priority: Notified → Viewed → Acknowledged → Responded → Closed', () => {
            const input = [
                s(Closed, '2026-03-03T08:00:00.000'),
                s(Responded, '2026-03-03T07:19:47.347'),
                s(Acknowledged, '2026-03-03T07:17:00.000'),
                s(Notified, '2026-03-03T07:10:27.403'),
                s(Viewed, '2026-03-03T07:15:20.083'),
            ];
            const result = sortStatusesReversePriority(input);
            expect(result.map((x) => x.status)).toEqual([
                Notified, Viewed, Acknowledged, Responded, Closed,
            ]);
        });

        it('sorts newest-first within the same priority', () => {
            const input = [
                s(Notified, '2026-03-03T07:10:27.403'),
                s(Notified, '2026-03-03T07:13:40.233'),
            ];
            const result = sortStatusesReversePriority(input);
            expect(result.map((x) => x.effectiveAt)).toEqual([
                '2026-03-03T07:13:40.233',
                '2026-03-03T07:10:27.403',
            ]);
        });

        it('Acknowledged via SMS before Viewed (app not opened)', () => {
            const input = [
                s(Notified, '2026-03-02T18:52:20.147'),
                s(Acknowledged, '2026-03-02T19:00:00.000'),
                s(Viewed, '2026-03-02T19:10:00.000'),
            ];
            const result = sortStatusesReversePriority(input);
            expect(result.map((x) => x.status)).toEqual([
                Notified, Viewed, Acknowledged,
            ]);
        });
    });

    describe('getTimelineSorters', () => {
        it('vertical + desc: sorts by priority, providers in original order', () => {
            const { sortStatuses: sort, orderProviders } = getTimelineSorters('vertical', 'desc');
            const input = [s(Notified, '2026-02-26T09:45:33.397'), s(Responded, '2026-02-26T09:50:00.000')];
            expect(sort(input)[0].status).toBe(Responded);
            expect(orderProviders(['A', 'B', 'C'])).toEqual(['A', 'B', 'C']);
        });

        it('horizontal + asc: sorts by reverse priority, providers reversed', () => {
            const { sortStatuses: sort, orderProviders } = getTimelineSorters('horizontal', 'asc');
            const input = [s(Responded, '2026-02-26T09:50:00.000'), s(Notified, '2026-02-26T09:45:33.397')];
            expect(sort(input)[0].status).toBe(Notified);
            expect(orderProviders(['A', 'B', 'C'])).toEqual(['C', 'B', 'A']);
        });

        it('vertical + asc: sorts Notified-first, providers in original order', () => {
            const { sortStatuses: sort, orderProviders } = getTimelineSorters('vertical', 'asc');
            const input = [s(Responded, '2026-02-26T09:50:00.000'), s(Notified, '2026-02-26T09:45:33.397')];
            expect(sort(input)[0].status).toBe(Notified);
            expect(orderProviders(['A', 'B', 'C'])).toEqual(['A', 'B', 'C']);
        });

        it('horizontal + desc: sorts Responded-first, providers reversed', () => {
            const { sortStatuses: sort, orderProviders } = getTimelineSorters('horizontal', 'desc');
            const input = [s(Notified, '2026-02-26T09:45:33.397'), s(Responded, '2026-02-26T09:50:00.000')];
            expect(sort(input)[0].status).toBe(Responded);
            expect(orderProviders(['A', 'B', 'C'])).toEqual(['C', 'B', 'A']);
        });
    });

    describe('findTopStatus', () => {
        it('returns null for empty providers array', () => {
            expect(findTopStatus([])).toBeNull();
        });

        it('returns Responded as top for single provider with full lifecycle', () => {
            const providers = [
                provider('Dr. A', [
                    s(Notified, '2026-02-26T09:45:33.397'),
                    s(Viewed, '2026-02-26T09:45:39.747'),
                    s(Responded, '2026-02-26T09:45:43.58'),
                ]),
            ];
            const result = findTopStatus(providers);
            expect(result?.status.status).toBe(Responded);
            expect(result?.provider.fullName).toBe('Dr. A');
        });

        it('picks Acknowledged over Viewed and Notified', () => {
            const providers = [
                provider('Dr. A', [
                    s(Notified, '2026-03-02T18:52:20.147'),
                    s(Viewed, '2026-03-02T18:59:40.477'),
                    s(Acknowledged, '2026-03-02T19:05:00.000'),
                ]),
            ];
            const result = findTopStatus(providers);
            expect(result?.status.status).toBe(Acknowledged);
        });

        it('picks Responded over Acknowledged', () => {
            // Dr. A acknowledged (stops escalation), Dr. B responded
            const providers = [
                provider('Dr. A', [
                    s(Notified, '2026-03-02T18:52:20.147'),
                    s(Acknowledged, '2026-03-02T19:05:00.000'),
                ]),
                provider('Dr. B', [
                    s(Notified, '2026-03-02T19:10:01.097'),
                    s(Responded, '2026-03-02T19:15:00.000'),
                ]),
            ];
            const result = findTopStatus(providers);
            expect(result?.status.status).toBe(Responded);
            expect(result?.provider.fullName).toBe('Dr. B');
        });

        it('picks Closed over Responded', () => {
            const providers = [
                provider('Dr. A', [
                    s(Notified, '2026-03-02T18:52:20.147'),
                    s(Viewed, '2026-03-02T19:00:00.000'),
                    s(Responded, '2026-03-02T19:05:00.000'),
                    s(Closed, '2026-03-02T19:30:00.000'),
                ]),
            ];
            const result = findTopStatus(providers);
            expect(result?.status.status).toBe(Closed);
        });

        it('picks Viewed as top when no one responded or acknowledged', () => {
            const providers = [
                provider('Dr. A', [
                    s(Notified, '2026-03-02T18:57:29.277'),
                    s(Viewed, '2026-03-02T18:59:40.47'),
                ]),
            ];
            const result = findTopStatus(providers);
            expect(result?.status.status).toBe(Viewed);
        });

        it('picks Responded over Viewed across multiple providers', () => {
            const providers = [
                // Dr. A (scheduled): Viewed only
                provider('Dr. A', [
                    s(Notified, '2026-03-02T19:10:01.097'),
                    s(Viewed, '2026-03-02T19:45:48.66'),
                ]),
                // Dr. B (escalated): Notified only
                provider('Dr. B', [
                    s(Notified, '2026-03-02T19:16:14.623'),
                ]),
                // Dr. C (escalated): Responded
                provider('Dr. C', [
                    s(Notified, '2026-03-02T19:25:22.437'),
                    s(Viewed, '2026-03-03T02:43:24.98'),
                    s(Responded, '2026-03-03T02:43:35.747'),
                ]),
            ];
            const result = findTopStatus(providers);
            expect(result?.status.status).toBe(Responded);
            expect(result?.provider.fullName).toBe('Dr. C');
        });

        it('tie-breaks by newest timestamp when multiple providers share same top status', () => {
            const providers = [
                provider('Dr. A', [s(Notified, '2026-03-02T19:25:22.437')]),
                provider('Dr. B', [s(Notified, '2026-03-02T19:29:22.287')]),
            ];
            const result = findTopStatus(providers);
            expect(result?.provider.fullName).toBe('Dr. B');
            expect(result?.status.effectiveAt).toBe('2026-03-02T19:29:22.287');
        });

        it('handles all-Notified escalation chain', () => {
            const providers = [
                provider('Dr. A', [s(Notified, '2026-03-02T19:33:21.547')]),
                provider('Dr. B', [s(Notified, '2026-03-02T19:36:42.753')]),
                provider('Dr. C', [s(Notified, '2026-03-02T19:40:42.88')]),
            ];
            const result = findTopStatus(providers);
            expect(result?.status.status).toBe(Notified);
            // Newest timestamp wins — last escalated provider
            expect(result?.provider.fullName).toBe('Dr. C');
        });

        describe('display provider — picks first-notified when multiple match', () => {
            it('Responded: shows first-notified, not the newest responder', () => {
                // API order: last escalation first (Dr. C), scheduled last (Dr. A)
                const providers = [
                    provider('Dr. C', [
                        s(Notified, '2026-03-02T19:25:22.437'),
                        s(Viewed, '2026-03-03T02:43:24.98'),
                        s(Responded, '2026-03-03T02:43:35.747'),
                    ]),
                    provider('Dr. B', [
                        s(Notified, '2026-03-02T19:16:14.623'),
                    ]),
                    provider('Dr. A', [
                        s(Notified, '2026-03-02T19:10:01.097'),
                        s(Viewed, '2026-03-02T19:45:48.66'),
                        s(Responded, '2026-03-02T20:00:00.000'),
                    ]),
                ];
                const result = findTopStatus(providers)!;
                expect(result.status.status).toBe(Responded);
                // Dr. A is last in array = first-notified among responders
                expect(result.provider.fullName).toBe('Dr. A');
            });

            it('Acknowledged: shows first-notified acknowledger', () => {
                const providers = [
                    provider('Dr. B', [
                        s(Notified, '2026-03-02T19:10:01.097'),
                        s(Acknowledged, '2026-03-02T19:20:00.000'),
                    ]),
                    provider('Dr. A', [
                        s(Notified, '2026-03-02T18:52:20.147'),
                        s(Acknowledged, '2026-03-02T19:00:00.000'),
                    ]),
                ];
                const result = findTopStatus(providers)!;
                expect(result.status.status).toBe(Acknowledged);
                expect(result.provider.fullName).toBe('Dr. A');
            });

            it('Closed: shows first-notified provider with Closed', () => {
                const providers = [
                    provider('Dr. B', [
                        s(Notified, '2026-03-02T19:10:01.097'),
                        s(Responded, '2026-03-02T19:15:00.000'),
                        s(Closed, '2026-03-02T19:45:00.000'),
                    ]),
                    provider('Dr. A', [
                        s(Notified, '2026-03-02T18:52:20.147'),
                        s(Responded, '2026-03-02T19:00:00.000'),
                        s(Closed, '2026-03-02T19:30:00.000'),
                    ]),
                ];
                const result = findTopStatus(providers)!;
                expect(result.status.status).toBe(Closed);
                expect(result.provider.fullName).toBe('Dr. A');
            });

            it('Viewed: shows first-notified viewer', () => {
                const providers = [
                    provider('Dr. B', [
                        s(Notified, '2026-03-02T19:22:16.403'),
                        s(Viewed, '2026-03-03T02:43:24.957'),
                    ]),
                    provider('Dr. A', [
                        s(Notified, '2026-03-02T19:10:01.097'),
                        s(Viewed, '2026-03-02T19:15:40.477'),
                    ]),
                ];
                const result = findTopStatus(providers)!;
                expect(result.status.status).toBe(Viewed);
                expect(result.provider.fullName).toBe('Dr. A');
            });

            it('Notified: shows first-notified when all are only Notified', () => {
                // API order: last escalation first
                const providers = [
                    provider('Dr. C', [s(Notified, '2026-03-02T19:40:42.88')]),
                    provider('Dr. B', [s(Notified, '2026-03-02T19:36:42.753')]),
                    provider('Dr. A', [s(Notified, '2026-03-02T19:33:21.547')]),
                ];
                const result = findTopStatus(providers)!;
                expect(result.status.status).toBe(Notified);
                // Last in array = first-notified
                expect(result.provider.fullName).toBe('Dr. A');
            });

            it('only one provider has top status — shows that provider directly', () => {
                // API order: last escalation first, scheduled last
                const providers = [
                    provider('Dr. D', [
                        s(Notified, '2026-03-02T19:33:21.547'),
                        s(Viewed, '2026-03-03T02:43:24.98'),
                        s(Responded, '2026-03-03T02:43:35.747'),
                    ]),
                    provider('Dr. C', [s(Notified, '2026-03-02T19:25:22.437')]),
                    provider('Dr. B', [s(Notified, '2026-03-02T19:16:14.623')]),
                    provider('Dr. A', [
                        s(Notified, '2026-03-02T19:10:01.097'),
                        s(Viewed, '2026-03-02T19:45:48.66'),
                    ]),
                ];
                const result = findTopStatus(providers)!;
                expect(result.status.status).toBe(Responded);
                // Only Dr. D responded — no multi-match resolution needed
                expect(result.provider.fullName).toBe('Dr. D');
            });
        });
    });
});
