import CommonApi from "./CommonApi";
import endpoints from './endpoints.json'
import { IdentityResult } from "./AdministrationService";
import { AxiosError } from "axios";
import { GetErrorsInfoFromException } from "helpers/ErrorsHelper";
import { ReferenceCarrier } from "./ReferenceService";
import { InsuranceInfo } from "components/insuranceEligibilities/ShadowHtmlView";
import { formatDateTime } from "utils/dateUtils";
import qs from 'qs';

export interface InsuranceEligibilityHistory {
    id: string;
    createdDate: string;
    insuranceStatus: string;
}

export interface CoverageDetectionHistory {
    id: string;
    createdDate: string;
    coverageStatus: string;
}

export interface InsuranceHistoryResponse {
    htmlContent: string;
    createdDate: string;
    npi?: string;
    jsonContent?: string;
}

export const sanitizeHtml = (detail: InsuranceHistoryResponse) => {
    // remove <script>...</script>
    let cleaned = detail.htmlContent.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "");

    // remove inline event handler (onclick, onmouseover, ...)
    cleaned = cleaned.replace(/\son\w+\s*=\s*["']?[^"'\s>]*["']?/gi, "");

    // change <a ...> to <span>
    cleaned = cleaned.replace(/<a\b[^>]*>/gi, "<span>");
    cleaned = cleaned.replace(/<\/a>/gi, "</span>");
    // Change <h1>Eligibility Response</h1>
    cleaned = cleaned.replace(/<h1[^>]*>Eligibility Response<\/h1>/gi, "<h1></h1>");

    // make "Processed: ..." time flexible
    if (detail.createdDate) {
        cleaned = cleaned.replace(
            /(<div class="InlineLabel">Processed:<\/div>\s*<div class="InlineText">)([^<]+)(<\/div>)/i,
            `$1${formatDateTime(detail.createdDate)}$3`
        );
    }
    // Change <div class="InlineLabel">Processed:</div> to Verified
    cleaned = cleaned.replace(
        /<div class="InlineLabel">Processed:<\/div>/gi,
        '<div class="InlineLabel">Verified:</div>'
    );

    cleaned = cleaned.replace(
        /(<div class="InlineLabel">Verified:<\/div>\s*<div class="InlineText">[^<]*<\/div>)/i,
        `$1
            <div class="InlineLabel npi-label">NPI:</div>
            <div class="InlineText">${detail.npi || "N/A"}</div>`
    );

    return `${cleaned}
                    <style>
                        .ActiveCoverage {
                            background-color: #1184b1 !important;
                        }
                        .Collapsed {
                            display: block !important;
                            border-radius: 0 0 5px 5px !important;
                        }
                        .SectionHeader.Collapsed {
                            border-radius: 5px 5px 0 0 !important;
                        }
                        .ListItem {
                            position: relative;
                            padding-right: 120px;
                        }

                        .HeaderLine {
                            display: flex;
                            align-items: center;
                        }

                        .HeaderLine .InlineLabel {
                            font-size: unset;
                        }

                        .HeaderLine .npi-label {
                            margin-left: auto;
                        }

                        .ListItem span.text-content {
                            flex: 1;
                            display: block;
                            padding-bottom: 10px;
                        }

                        .ws-line-btn {
                            position: absolute;
                            top: 0;
                            right: 0;
                            padding: 4px 10px;
                            font-size: 12px;
                            background: #1184B1;
                            color: #fff;
                            border: none;
                            border-radius: 4px;
                            cursor: pointer;
                            white-space: nowrap;
                        }

                        .ws-line-btn:hover {
                            background: #006790;
                        }
                        .ws-line-btn:disabled {
                            background: #9aa7b0;
                            cursor: not-allowed;
                            opacity: 0.6;
                        }
                        .ws-line-btn.not-found {
                            background: transparent;
                            color: #d93025;
                            border: 1px solid #d93025;
                            cursor: not-allowed;
                        }

                        .ws-line-btn.not-found:hover {
                            background: transparent;
                        }
                    </style>
                    `;
};

export const sortByCreatedDateDesc = <T extends { createdDate: string }>(items: T[]): T[] => {
    return [...items].sort((a, b) => {
        const dateA = new Date(a.createdDate).getTime();
        const dateB = new Date(b.createdDate).getTime();
        return dateB - dateA; // newest first
    });
};

export const findMatchingCarrier = (carriers: ReferenceCarrier[], insuranceInfo: InsuranceInfo) => {

    const normalize = (value?: string | null) =>
        (value ?? "")
            .trim()
            .toUpperCase()
            .replace(/[^A-Z0-9 ]+/g, " ")
            .replace(/\s+/g, " ");

    const levenshteinDistance = (aRaw: string, bRaw: string) => {
        const a = normalize(aRaw);
        const b = normalize(bRaw);

        if (a === b) return 0;
        if (!a.length) return b.length;
        if (!b.length) return a.length;

        const prev = new Array<number>(b.length + 1);
        const curr = new Array<number>(b.length + 1);

        for (let j = 0; j <= b.length; j++) prev[j] = j;

        for (let i = 1; i <= a.length; i++) {
            curr[0] = i;
            const aChar = a.charCodeAt(i - 1);
            for (let j = 1; j <= b.length; j++) {
                const cost = aChar === b.charCodeAt(j - 1) ? 0 : 1;
                curr[j] = Math.min(
                    prev[j] + 1,
                    curr[j - 1] + 1,
                    prev[j - 1] + cost
                );
            }
            for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
        }

        return prev[b.length];
    };

    const similarityScore = (candidateName: string, targetName: string) => {
        const candidate = normalize(candidateName);
        const target = normalize(targetName);

        if (!candidate || !target) return 0;
        if (candidate === target) return 1.5;

        const distance = levenshteinDistance(candidate, target);
        const maxLen = Math.max(candidate.length, target.length) || 1;
        const base = 1 - distance / maxLen;

        const containsBonus = candidate.includes(target) || target.includes(candidate) ? 0.25 : 0;
        const startsBonus = candidate.startsWith(target) || target.startsWith(candidate) ? 0.15 : 0;

        return base + containsBonus + startsBonus;
    };

    const insuranceCarrierName = normalize(insuranceInfo?.carrierName);
    const insurancePayerId = normalize(insuranceInfo?.payerId);


    if (!carriers?.length || !insurancePayerId) return undefined;

    // 1) Prefer: exact carrierName + payorId
    let carrier = carriers.find(x =>
        normalize(x.carrierName) === insuranceCarrierName &&
        normalize(x.payorId) === insurancePayerId
    );

    // 2) Next: includes carrierName + payorId (existing behavior)
    if (!carrier && insuranceCarrierName) {
        carrier = carriers.find(x =>
            normalize(x.payorId) === insurancePayerId &&
            normalize(x.carrierName).includes(insuranceCarrierName)
        );
    }

    // 3) Fallback: match by payerId only; if multiple, pick the closest name
    if (!carrier) {
        const payorMatches = carriers.filter(x => normalize(x.payorId) === insurancePayerId);
        if (!payorMatches.length) return undefined;
        if (payorMatches.length === 1 || !insuranceCarrierName) return payorMatches[0];

        carrier = payorMatches.reduce((best, current) => {
            const bestScore = similarityScore(best.carrierName, insuranceCarrierName);
            const currentScore = similarityScore(current.carrierName, insuranceCarrierName);
            if (currentScore !== bestScore) return currentScore > bestScore ? current : best;

            const bestDist = levenshteinDistance(best.carrierName, insuranceCarrierName);
            const currentDist = levenshteinDistance(current.carrierName, insuranceCarrierName);
            if (currentDist !== bestDist) return currentDist < bestDist ? current : best;

            return best;
        }, payorMatches[0]);

    }

    return carrier;
}

export default class InsuranceVerificationService extends CommonApi {

    CoverageDetection = async (patientId: string, facilityId?: string): Promise<IdentityResult> => {
        return await this.post(`${endpoints.COVERAGE_DETECTION}/${patientId}?${qs.stringify({ facilityId }, { skipNulls: true })}`)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return GetErrorsInfoFromException(error);
            });
    }

    InsuranceVerification = async (insuranceId: string, facilityId?: string): Promise<IdentityResult> => {
        return await this.post(`${endpoints.INSURANCE_VERIFICATION}/${insuranceId}?${qs.stringify({ facilityId }, { skipNulls: true })}`)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return GetErrorsInfoFromException(error);
            });
    }

    InsuranceVerifications = async (insuranceIds: string[], facilityId?: string): Promise<IdentityResult> => {
        return await this.post(`${endpoints.INSURANCE_VERIFICATION}?${qs.stringify({ facilityId }, { skipNulls: true })}`, insuranceIds)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return GetErrorsInfoFromException(error);
            });
    }

    GetEligibilityHistoryDetail = async (historyId: string): Promise<InsuranceHistoryResponse> => {
        return await this.get(`${endpoints.INSURANCE_VERIFICATION_HISTORY}/${historyId}`)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
    }

    GetCoverageHistoryDetail = async (historyId: string): Promise<InsuranceHistoryResponse> => {
        return await this.get(`${endpoints.COVERAGE_DETECTION_HISTORY}/${historyId}`)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return null;
            });
    }

    GetCoverageHistories = async (personId: string): Promise<CoverageDetectionHistory[]> => {
        return await this.get(`${endpoints.COVERAGE_DETECTION_HISTORIES}/${personId}`)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return GetErrorsInfoFromException(error);
            });
    }

    GetEligibilityHistories = async (insuranceId: string): Promise<InsuranceEligibilityHistory[]> => {
        return await this.get(`${endpoints.INSURANCE_ELIGIBILITY_HISTORIES}/${insuranceId}`)
            .then(response => {
                return response.data;
            })
            .catch((error: AxiosError<{ additionalInfo: string }>) => {
                return GetErrorsInfoFromException(error);
            });
    }
}
