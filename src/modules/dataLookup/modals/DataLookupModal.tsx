import { useState, useCallback } from 'react'
import { CModal, CModalBody, CModalHeader, CModalTitle } from "@coreui/react-pro";
import fullScreenIcon from "assets/images/dataLookup/fullScreenIcon.svg"
import closeIcon from "assets/images/dataLookup/closeIcon.svg"

import HeaderNavigator from '../components/HeaderNavigator';
import DataLookupStep from '../components/DataLookupStep';
import LoadingPlaceholder from '../components/LoadingPlaceholder';
import ProcessingPlaceholder from '../components/ProcessingPlaceholder';

import { useDataLookupSteps } from '../hooks/useDataLookupSteps';
import { useDataLookupData } from '../hooks/useDataLookupData';

import { EDataLookupStepKey } from 'modules/dataLookup/types/steps';
import { steps } from '../constants/steps';

type DataLookupModalProps = {
    patientId: string,
    orgId: string,
    visible: boolean,
    onClose: () => void,
    resetPatientPageData: () => void,
    onImport?: (sectionKey: EDataLookupStepKey) => void,
    resetEncounterDataLookup?: () => Promise<void>,
    isProblemListDataLookup?: boolean
}

const DataLookupModal = ({
    patientId,
    orgId,
    visible,
    onClose,
    resetPatientPageData,
    onImport,
    resetEncounterDataLookup,
    isProblemListDataLookup
}: DataLookupModalProps) => {

    const {
        currentIndex,
        goTo,
        next,
        prev,
        reset,
        visited
    } = useDataLookupSteps(steps.map(s => s.key));

    const { data, isLoading, fetchDataLookup } = useDataLookupData(patientId, visible);

    const [ isUnsaved, setIsUnsaved ] = useState<boolean>(false);
    const [ proceedCallback, setProceedCallback ] = useState<(() => void) | null>(null);
    const [ showWarningModal, setShowWarningModal ] = useState<boolean>(false);
    const [ isFullScreen, setIsFullScreen ] = useState<boolean>(false);
    const onToggleFullScreen = () => {
        setIsFullScreen(prev => !prev);
    }

    // HANDLERS
    const handleGoTo = (index: number) => {
        if (isUnsaved) {
            setShowWarningModal(true);
            setProceedCallback(() => () => goTo(index));
            return;
        }
        goTo(index);
    };

    const handlePrev = () => {
        if (isUnsaved) {
            setShowWarningModal(true);
            setProceedCallback(() => prev);
            return;
        }
        prev();
    };

    const handleClose = () => {
        if (isUnsaved) {
            setShowWarningModal(true);
            setProceedCallback(() => () => {
                onClose();
            });
            return;
        }

        setIsUnsaved(false);
        reset();
        onClose();
    }

    const handleProceed = useCallback(() => {
        setIsUnsaved(false);
        setShowWarningModal(false);
        proceedCallback?.();
    },[proceedCallback])

    return (
        <>
            <CModal
                fullscreen={isFullScreen}
                alignment="center"
                size="xl"
                backdrop="static"
                visible={visible}
                onClose={handleClose}
            >
                <CModalHeader closeButton={false}
                    id="data-lookup-modal-header"
                    style={{ paddingLeft: '18px', backgroundColor: '#051923', color: 'white' }}
                >
                    <CModalTitle className="fw-bold" style={{ fontSize: "20px" }}>Data Lookup</CModalTitle>
                    <div style={{ display: "flex", marginLeft: "auto" }}>
                        <img role='button'
                            className='me-2'
                            alt="full screen"
                            src={fullScreenIcon}
                            onClick={onToggleFullScreen}
                            style={{ transform: `rotate(${isFullScreen ? "90deg" : "270deg"})` }}
                        />
                        <img role='button'
                            alt="close"
                            src={closeIcon}
                            onClick={handleClose}
                        />
                    </div>
                </CModalHeader>
                <CModalBody className='p-0'>
                    <HeaderNavigator
                        disabled={isLoading || !data}
                        steps={isProblemListDataLookup ? [steps[0]] : steps}
                        currentIndex={currentIndex}
                        visited={visited}
                        goTo={handleGoTo}
                    />
                    {isLoading ? (
                        <div className='pt-4 px-5'>
                            <LoadingPlaceholder />
                            <div className='pt-4'/>
                            <LoadingPlaceholder />
                        </div>
                    ) : (
                        <>
                            {data ? (
                                <DataLookupStep
                                    step={steps[currentIndex]}
                                    isLastStep={isProblemListDataLookup || currentIndex === steps.length - 1}
                                    data={data}
                                    orgId={orgId}
                                    patientId={patientId}
                                    isFullScreen={isFullScreen}
                                    resetPatientPageData={resetPatientPageData}
                                    fetchDataLookup={fetchDataLookup}
                                    setIsUnsaved={setIsUnsaved}
                                    warningModalVisible={showWarningModal}
                                    onCloseWarningModal={() => setShowWarningModal(false)}
                                    onProceedWarning={handleProceed}
                                    onImport={onImport}
                                    resetEncounterDataLookup={resetEncounterDataLookup}
                                    navigationDisabled={isLoading || !data}
                                    onPrev={handlePrev}
                                    onNext={next}
                                    onFinish={() => {
                                        reset();
                                        onClose();
                                    }}
                                />
                            ): (
                                <ProcessingPlaceholder />
                            )}
                        </>
                    )}
                </CModalBody>
            </CModal>
        </>
    )
}

export default DataLookupModal
