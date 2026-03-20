import moment from "moment";
import { Admission } from "services/AdmissionService";
import { AcoStatusMap, HighCostColorMap, PatientValidAcoModel } from "services/PatientAcoService";
import { Reference } from "services/ReferenceService";
import { PatientTagModel } from "services/TagService";
import { checkLeave } from "./PatientHelper";
import StyledTag from "components/tags/StyledTag";
import { CCMBadge } from "./PatientListHelper";
import configData from '../config.json'
import { t } from "i18next";

interface TagItem {
  id: string;
  element: React.ReactNode;
  tooltip?: React.ReactNode;
  name: string;
}

export function buildPatientTags({
  patient,
  admission,
  patientAcos,
  patientTags,
  consentReference,
  dateFormat,
  className,
}: {
  patient?: any;
  admission?: Admission;
  patientAcos: PatientValidAcoModel[];
  patientTags: PatientTagModel[];
  consentReference: Reference | null;
  dateFormat?: string;
  className?: string;
}): TagItem[] {
  const allTags: TagItem[] = [];
  const now = moment();
  // 1. DEC
  if (patient?.dod) {
    allTags.push({
      id: "dec",
      element: (
        <StyledTag text="DEC" textColor="danger" backgroundColor="danger" className={className} />
      ),
      tooltip: `DOD: ${moment(patient?.dod).format(dateFormat)}`,
      name: "DEC",
    });
  }

  // 2. On Leave
  if (checkLeave(admission)) {
    allTags.push({
      id: "onLeave",
      element: (
        <StyledTag text="On Leave" textColor="danger" backgroundColor="danger" className={className} />
      ),
      tooltip: (
        <>
          <div>
            <span>On Leave from:</span>
            <span style={{ paddingLeft: "30px" }}>
              {moment(admission?.leaveEffectiveDate).format(dateFormat)}
            </span>
          </div>
          <div>
            <span>Return from Leave:</span>
            <span style={{ paddingLeft: "10px" }}>
              {admission?.returnFromLeaveDate
                ? moment(admission.returnFromLeaveDate).format(dateFormat)
                : "Unknown"}
            </span>
          </div>
        </>
      ),
      name: "On Leave",
    });
  }

  // 3. CCM
  if (
    patient &&
    consentReference &&
    consentReference?.id !== configData.CONSENT_STATUSES.HAS_NOT_BEEN_ASKED
  ) {
    allTags.push({
      id: "ccm",
      element: (
        <img
          title={consentReference?.value}
          alt=""
          className="ms-2"
          src={CCMBadge(consentReference?.id ?? patient?.ccmConsentStatusRefId)}
        />
      ),
      name: `CCM - ${consentReference?.value}`,
    });
  }

  // 4. ACOs
  patientAcos?.forEach((aco) => {
    if (aco.acoType === "ACO") {
      allTags.push({
        id: `aco-${aco.acoId}`,
        element: (
          <StyledTag
            text={AcoStatusMap[aco.status ?? 0].toUpperCase()}
            textColor={HighCostColorMap[Number(aco.highCost)]}
            backgroundColor={HighCostColorMap[Number(aco.highCost)]}
            className={className}
          />
        ),
        tooltip: renderAcoTooltip(aco),
        name: `ACO - ${aco.acoName}`,
      });
    }
    else {
      allTags.push({
        id: `aco-${aco.acoId}`,
        element: (
          <StyledTag
            text={aco.acoType!}
            textColor="success"
            backgroundColor="success"
            className={className}
          />
        ),
        tooltip: renderSimpleTooltip(aco),
        name: `${aco.acoType} - ${aco.acoName}`,
      });
    }
  });

  // 5. Hospice
  if (patient?.insurancehospice || patient?.isHospice) {
    allTags.push({
      id: "hospice",
      element: (
        <StyledTag text="HOS" textColor="warning" backgroundColor="warning" className={className} />
      ),
      tooltip: t("patient.detail.ishospice"),
      name: "Hospice",
    });
  }

  // 6. New Patient
  if (patient?.newpatient) {
    allTags.push({
      id: "newpatient",
      element: (
        <StyledTag text="NEW" textColor="primary" backgroundColor="primary" className={className} />
      ),
      tooltip: t("patient.detail.newpatient"),
      name: "New",
    });
  }

  // 7. Patient Tags (active only)
  (Array.isArray(patientTags) ? patientTags : [])
    .filter(
      (p) =>
        (!p.startDate || moment.utc(p.startDate).local().startOf("day").isSameOrBefore(now)) &&
        (!p.endDate || moment.utc(p.endDate).local().endOf("day").isSameOrAfter(now))
    )
    .forEach((tag) => {
      allTags.push({
        id: tag.id!,
        element: (
          <StyledTag
            text={tag.tagName!}
            textColor={tag.textColor}
            backgroundColor={tag.backgroundColor}
            className={className}
          />
        ),
        tooltip: tag.comment,
        name: tag.tagName ?? "",
      });
    });

  return allTags;
}

export const formatString = (s?: string | null) =>
  s ? s.charAt(0).toUpperCase() + s.slice(1) : "None";

export const formatDate = (d?: Date | string | null, dateFormat?: string) =>
  d ? moment(d).local().format(dateFormat ?? configData.DEFAULT_DATE_FORMAT) : "None";

export const formatNumber = (n?: number | null) =>
  n != null ? Number(n).toFixed(2).toLocaleString() : "None";

export const formatCurrency = (n?: number | null) =>
  n != null ? `$${Number(n).toLocaleString()}` : "None";

export const formatSSN = (ssn?: string | number | null) => {
  if (ssn == null) return "";

  const digits = String(ssn).replace(/\D/g, "");

  if (digits.length <= 3) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 3)}-${digits.slice(3)}`;

  return `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5)}`;
};


export const formatTIN = (tin?: string | number | null) => {
  if (tin == null) return "None";
  const digits = String(tin).replace(/\D/g, "");

  if (digits.length <= 2) {
    return digits;
  }

  return `${digits.slice(0, 2)}-${digits.slice(2)}`;
};

export const renderAcoTooltip = (aco: PatientValidAcoModel) => (
  <div style={{ whiteSpace: "pre-line" }}>
    <div>{aco.acoName}</div>
    <div>Effective Date: {aco.effectiveDate}</div>
    <div><strong>TIN – </strong> {formatTIN(aco.tin)}</div>
    <div><strong>AWV – </strong> {formatDate(aco.lastAWV)}</div>
    <div><strong>RAF History -</strong> {formatNumber(aco.rafHistory)}</div>
    <div><strong>RAF Current -</strong> {formatNumber(aco.rafCurrent)}</div>
    <div><strong>Cost YTD -</strong> {formatCurrency(aco.costYTD)}</div>
    <div><strong>PBPM -</strong> {formatCurrency(aco.pbpm)}</div>
    <div><strong>OPT Low -</strong> {formatCurrency(aco.optLow)}</div>
    <div><strong>OPT High -</strong> {formatCurrency(aco.optHigh)}</div>
    <div><strong>DME &gt; $30000 -</strong> {formatCurrency(aco.dmeOver3000)}</div>
    <div>
      <strong>High Cost -</strong>{" "}
      {aco.highCost == null ? "None" : aco.highCost ? "Yes" : "No"}
    </div>
    <div>
      <strong>Assignment Risk / Opportunity -</strong>{" "}
      {formatString(aco.assignmentRiskOpportunity)}
    </div>
  </div>
);

const renderSimpleTooltip = (aco: PatientValidAcoModel) => (
  <div style={{ textAlign: "center" }}>
    <div>{aco.acoName}</div>
    <div>Effective Date: {aco.effectiveDate}</div>
  </div>
);
