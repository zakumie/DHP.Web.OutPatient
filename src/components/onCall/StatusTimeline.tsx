import React from "react";
import { OnCallProviderStatus, StatusSortOrder, TimelineVariant } from "../../types/onCall.types";
import { formatDateTime } from "../../utils/dateUtils";
import { getTimelineSorters } from "../../utils/onCallStatusUtils";
import styles from "./StatusTimeline.module.scss";

const STATUS_DOT: Partial<Record<OnCallProviderStatus, string>> = {
    [OnCallProviderStatus.Notified]: styles.dotNotified,
    [OnCallProviderStatus.Viewed]: styles.dotViewed,
    [OnCallProviderStatus.Responded]: styles.dotResponded,
    [OnCallProviderStatus.Closed]: styles.dotResponded,
    [OnCallProviderStatus.Acknowledged]: styles.dotNotified,
    [OnCallProviderStatus.Spam]: styles.dotSpam,
};

const STATUS_LABEL: Partial<Record<OnCallProviderStatus, string>> = {
    [OnCallProviderStatus.Notified]: styles.labelDefault,
    [OnCallProviderStatus.Viewed]: styles.labelViewed,
    [OnCallProviderStatus.Responded]: styles.labelResponded,
    [OnCallProviderStatus.Closed]: styles.labelResponded,
    [OnCallProviderStatus.Acknowledged]: styles.labelDefault,
    [OnCallProviderStatus.Spam]: styles.labelSpam,
};

interface TimelineStatus {
    status: OnCallProviderStatus;
    effectiveAt: string;
}

export interface TimelineProvider {
    id: string | number;
    fullName: string;
    statuses: TimelineStatus[];
    isEscalation?: boolean;
    escalationScope?: string;
    escalationSourceEntityName?: string;
}

interface StatusTimelineProps {
    providers: TimelineProvider[];
    variant?: TimelineVariant;
    statusSortOrder: StatusSortOrder;
}

export const StatusTimeline: React.FC<StatusTimelineProps> = ({ providers, variant = "vertical", statusSortOrder }) => {
    const isHorizontal = variant === "horizontal";
    const { sortStatuses: sortProviderStatuses, orderProviders } = getTimelineSorters(variant, statusSortOrder);

    const enriched = providers.map((p) => ({
        ...p,
        sortedStatuses: sortProviderStatuses(p.statuses || []),
    }));

    const orderedProviders = orderProviders(enriched);

    const flexRow = (
        <div className={`${styles.timeline} ${isHorizontal ? styles.timelineHorizontal : ""}`}>
            {orderedProviders.map((provider, idx) => {
                const isLast = idx === orderedProviders.length - 1;

                return (
                    <React.Fragment key={provider.id}>
                        <div className={`${styles.card} ${provider.isEscalation ? styles.cardEscalated : ""}`}>
                            <div className={styles.providerName}>
                                {provider.fullName || "Unknown Provider"}
                            </div>
                            {provider.escalationScope && (
                                <div className={styles.escalationScope}>({provider.escalationScope}{provider.escalationSourceEntityName ? ` — ${provider.escalationSourceEntityName}` : ''})</div>
                            )}
                            {provider.sortedStatuses.length === 0 ? (
                                <div className={styles.noNotifications}>No notifications</div>
                            ) : (
                                <div className={styles.statusList}>
                                    {provider.sortedStatuses.map((status, i) => (
                                        <div className={styles.statusItem} key={i}>
                                            <div className={`${styles.dot} ${STATUS_DOT[status.status] || styles.dotDefault}`} />
                                            <span className={`${styles.statusLabel} ${STATUS_LABEL[status.status] || ""}`}>
                                                {status.status}
                                            </span>
                                            <span className={styles.statusTime}>
                                                {formatDateTime(status.effectiveAt)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        {!isLast && (
                            <div className={`${styles.connector} ${isHorizontal ? styles.connectorHorizontal : ""}`}>
                                {isHorizontal ? (
                                    <>
                                        <div className={styles.arrowCircleH} />
                                        <div className={styles.arrowLineH} />
                                        <div className={styles.arrowHeadH} />
                                    </>
                                ) : (
                                    <>
                                        <div className={styles.arrowHead} />
                                        <div className={styles.arrowLine} />
                                        <div className={styles.arrowCircle} />
                                    </>
                                )}
                            </div>
                        )}
                    </React.Fragment>
                );
            })}
        </div>
    );

    return isHorizontal
        ? <div className={styles.timelineHorizontalWrapper}>{flexRow}</div>
        : flexRow;
};
