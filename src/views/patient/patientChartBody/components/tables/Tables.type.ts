import { Encounter } from 'services/EncounterService';
import { Admission } from 'services/AdmissionService';
import { ReactElement } from 'react';

export interface BaseTableProps {
    patientId?: string,
    healthGorillaId?: number | null,
    orgId?: string
}

export interface TableTitleProps {
    title: string | ReactElement,
    count?: string | number,
    actions?: ReactElement,
    align?: "left" | "right",
    inactive?: boolean,
    onClick?: () => void,
    style?: any,
    className?: string
}

export interface PatientTableProps extends BaseTableProps {
    patient?: any;
    admission?: Admission;
    setEncounterData?: (encounters: Encounter[]) => void;
}

export interface CQMTableProps extends BaseTableProps {
    patient?: any,
    patientOrgId?: string,
    encounterData?: Encounter[] | undefined;
    encounterId?: string;
    year?: number;
    fetchCqmStatus?: (data?: any[]) => Promise<void>;
    handleCloseModal?: (() => void) | undefined;
    eligibleCqms?: any[];
}

export interface AddOrderModalProps {
    show: boolean;
    onClose: () => void;
    saveOrderData: (orderType: number, consultationOrder: string, consultationOrganization: string, taxonomyRefId: number, comments: string) => void;
}