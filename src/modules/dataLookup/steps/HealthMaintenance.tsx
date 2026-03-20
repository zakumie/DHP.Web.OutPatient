import { useMemo } from 'react';
import moment from "moment";
import { CButton } from "@coreui/react-pro"
import { CommonDataLookupModel } from 'services/DataLookupService';
import { SecondaryButton } from 'components/buttons/SecondaryButton';
import SectionHeader from '../components/SectionHeader';
import SectionText from '../components/SectionText';
import DataLookupFeedback from '../components/DataLookupFeedback';
import { NOT_MENTIONED } from "constants/globalConstants";

type HealthMaintenanceDataLookupProps = {
    visible: boolean
    data: CommonDataLookupModel[],
    isFullScreen: boolean,
    navigationDisabled: boolean,
    onPrev: () => void,
    onFinish: () => void
}

const HealthMaintenance = ({visible, data, isFullScreen, navigationDisabled, onPrev, onFinish}: HealthMaintenanceDataLookupProps) => {
    const textArray = data.map((item: CommonDataLookupModel):string => {
        let date:string;
        if (item.medicalDate && typeof item.medicalDate === 'string' && moment(item.medicalDate).isValid()) {
            date = moment.utc(item.medicalDate).format('MM/DD/YYYY');
        } else {
            date = NOT_MENTIONED
        }
        return `${date}: ${item.content}`
    });
    const exchangeId = useMemo(() => {
        if(data.length > 0) return data[0].chatExchangeId || '';
        return '';
    }, [data]);

    if(!visible) return null;

    return (
        <div>
            <SectionHeader
                title="Health Maintenance"
                feedbackComponent={<DataLookupFeedback
                    section="common"
                    exchangeId={exchangeId}
                    feedbacks={[]}
                />}
            />
            <SectionText textArray={textArray} maxHeight={isFullScreen ? 800 : undefined}/>
            <div className='pt-4 pb-4 d-flex justify-content-end align-items-center'>
                <SecondaryButton
                    disabled={navigationDisabled}
                    className="me-2 px-3"
                    style={{ fontSize: "14px", paddingTop: "10px", paddingBottom: "9px" }}
                    onClick={onPrev}
                >
                    Previous
                </SecondaryButton>
                <CButton
                    className="primary-button px-3"
                    style={{ fontSize: "14px", paddingTop: "14px", paddingBottom: "14px" }}
                    disabled={navigationDisabled}
                    onClick={onFinish}
                >
                    Finish
                </CButton>
            </div>
        </div>
    )
}

export default HealthMaintenance
