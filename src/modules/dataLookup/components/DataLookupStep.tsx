import { memo } from "react";
import { EDataLookupStepKey, TDataLookupStep } from '../types/steps';
import { DataLookupModel } from 'services/DataLookupService';

import ProblemList from '../steps/ProblemList';
import PatientHistory from '../steps/PatientHistory';
import Allergies from '../steps/Allergies';
import Immunizations from '../steps/Immunizations';
import MedicalDevices from '../steps/MedicalDevices';
import HealthMaintenance from '../steps/HealthMaintenance';

type DataLookupStepProps = {
    step: TDataLookupStep,
    data: DataLookupModel,
    patientId: string,
    orgId: string,
    isFullScreen: boolean,
    resetPatientPageData: () => void,
    fetchDataLookup: () => Promise<void>,
    setIsUnsaved: (value: boolean) => void,
    warningModalVisible: boolean,
    onCloseWarningModal: () => void,
    onProceedWarning: () => void,
    onImport?: (sectionKey: EDataLookupStepKey) => void
    resetEncounterDataLookup?: () => Promise<void>,
    navigationDisabled: boolean,
    onPrev: () => void,
    onNext: () => void,
    onFinish: () => void,
    isLastStep: boolean
}

const DataLookupStep = ({
    step,
    data,
    patientId,
    orgId,
    isFullScreen,
    resetPatientPageData,
    fetchDataLookup,
    setIsUnsaved,
    warningModalVisible,
    onCloseWarningModal,
    onProceedWarning,
    onImport,
    resetEncounterDataLookup,
    navigationDisabled,
    onPrev,
    onNext,
    onFinish,
    isLastStep
}: DataLookupStepProps) => {
    const attrs = {
        patientId,
        setIsUnsaved,
        onCloseWarningModal,
        onProceedWarning,
        isFullScreen,
        navigationDisabled
    }
    return <div className='pt-3 px-5'>
        <ProblemList
            visible={step.key === EDataLookupStepKey.ProblemList}
            data={data[EDataLookupStepKey.ProblemList]}
            orgId={orgId}
            resetPatientPageData={resetPatientPageData}
            warningModalVisible={step.key === EDataLookupStepKey.ProblemList && warningModalVisible}
            onImport={onImport}
            onNext={onNext}
            onFinish={onFinish}
            isLastStep={isLastStep}
            {...attrs}
        />
        <PatientHistory
            visible={step.key === EDataLookupStepKey.PatientHistory}
            data={data[EDataLookupStepKey.PatientHistory]}
            fetchDataLookup={fetchDataLookup}
            warningModalVisible={step.key === EDataLookupStepKey.PatientHistory && warningModalVisible}
            resetEncounterDataLookup={resetEncounterDataLookup}
            onPrev={onPrev}
            onNext={onNext}
            {...attrs}
        />
        <Allergies
            visible={step.key === EDataLookupStepKey.Allergies}
            data={data[EDataLookupStepKey.Allergies]}
            orgId={orgId}
            resetPatientPageData={resetPatientPageData}
            warningModalVisible={step.key === EDataLookupStepKey.Allergies && warningModalVisible}
            onImport={onImport}
            onPrev={onPrev}
            onNext={onNext}
            {...attrs}
        />
        <Immunizations
            visible={step.key === EDataLookupStepKey.Immunizations}
            data={data[EDataLookupStepKey.Immunizations]}
            orgId={orgId}
            resetPatientPageData={resetPatientPageData}
            warningModalVisible={step.key === EDataLookupStepKey.Immunizations && warningModalVisible}
            onImport={onImport}
            onPrev={onPrev}
            onNext={onNext}
            {...attrs}
        />
        <MedicalDevices
            visible={step.key === EDataLookupStepKey.MedicalDevices}
            data={data[EDataLookupStepKey.MedicalDevices]}
            isFullScreen={isFullScreen}
            navigationDisabled={navigationDisabled}
            onPrev={onPrev}
            onNext={onNext}
        />
        <HealthMaintenance
            visible={step.key === EDataLookupStepKey.HealthMaintenance}
            data={data[EDataLookupStepKey.HealthMaintenance]}
            isFullScreen={isFullScreen}
            navigationDisabled={navigationDisabled}
            onPrev={onPrev}
            onFinish={onFinish}
        />
    </div>
};

export default memo(DataLookupStep)
