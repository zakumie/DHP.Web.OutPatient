import { useCheckUserPermission } from "hooks/useCheckUserPermission";
import { t } from "i18next";
import { useEffect, useRef } from "react";
import { findMatchingCarrier } from "services/InsuranceVerificationService";
import { ReferenceCarrier } from "services/ReferenceService";

export interface InsuranceInfo {
    carrierName: string;
    policyNumber: string;
    payerId: string;
}

interface ShadowHtmlProps {
    createdInsurances?: InsuranceInfo[],
    carriers?: ReferenceCarrier[]
    html: string;
    isActive?: boolean
    onNetworkLineClick?: (info: InsuranceInfo) => void;
}

export default function ShadowHtmlView({ html, isActive, createdInsurances, carriers, onNetworkLineClick }: ShadowHtmlProps) {
    const hostRef = useRef<HTMLDivElement>(null);
    const canCreateInsurance = useCheckUserPermission('CREATE_INSURANCE');

    useEffect(() => {
        if (!hostRef.current) return;

        const shadow = hostRef.current.shadowRoot ?? hostRef.current.attachShadow({ mode: "open" });

        shadow.innerHTML = html;

        const listItems = shadow.querySelectorAll(".ListItem");

        listItems.forEach(item => {
            const el = item as HTMLElement;

            const text = el.innerText || "";

            // Only process coverage lines
            if (!text.toUpperCase().includes("COVERAGE FOUND FOR")) return;

            // Extract values
            const carrierMatch = text.match(/COVERAGE FOUND FOR\s+([^()]+)/i);
            const payerMatch = text.match(/\(([^)]+)\)\s*-/);
            const policyMatch = text.match(/Subscriber ID\s+([A-Za-z0-9\-]+)/i);

            const carrierName = carrierMatch?.[1]?.trim() || "";
            const payerId = payerMatch?.[1]?.trim() || "";
            const policyNumber = policyMatch?.[1]?.trim() || "";

            const isCreated = createdInsurances?.some(ci =>
                ci.policyNumber === policyNumber &&
                ci.payerId === payerId
            );

            const info: InsuranceInfo = { carrierName, policyNumber, payerId } 

            let carrier: undefined | ReferenceCarrier = undefined;

            if (carriers) {
                carrier = findMatchingCarrier(carriers, info)
            }

            // Wrap text in <span> for layout
            if (!el.querySelector("span.text-content")) {
                const textNode = document.createElement("span");
                textNode.className = "text-content";
                textNode.textContent = text.trim();
                el.innerHTML = "";
                el.appendChild(textNode);
            }

            if (isActive !== true || !onNetworkLineClick || !canCreateInsurance) return;

            let btn = el.querySelector(".ws-line-btn") as HTMLButtonElement | null;

            if (!btn) {
                btn = document.createElement("button");
                btn.className = "ws-line-btn";
                btn.textContent = t('coverageEligibility.buttons.createInsurance');
                el.appendChild(btn);

                btn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    if (btn?.disabled) return;

                    onNetworkLineClick?.(info);
                });
            }

            if (isCreated) {
                btn.disabled = true;
                btn.title = t('coverageEligibility.tooltips.created');
            } else if (carrier === undefined) {
                btn.disabled = true;
                btn.classList.add("not-found");
                btn.title = t('coverageEligibility.tooltips.payerNotFound');
            } else {
                btn.disabled = false;
            }
        });

    }, [html, onNetworkLineClick, createdInsurances, carriers]);

    return <div ref={hostRef} />;
}
