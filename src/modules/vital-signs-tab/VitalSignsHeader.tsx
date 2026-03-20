import { CRow, CCol } from "@coreui/react-pro";
import AddIcon from '@mui/icons-material/Add';
import { t } from "i18next";
import { AppTabs, NewTabs } from "../../components/tabs/AppTabs";
import { getFormattedDate } from "../../helpers/GlobalHelper";
import leftdatevital from '../../assets/images/menu-icons/leftdatevital.png';
import rightdatevital from '../../assets/images/menu-icons/rightdatevital.png';

interface VitalSignsHeaderProps {
    hadCreatePermission: boolean;
    handleOpenAddVital: () => void;
    modifyVitalDates: (direction: boolean) => void;
    startDate: Date;
    endDate: Date;
}

export function VitalSignsHeader({
    hadCreatePermission,
    handleOpenAddVital,
    modifyVitalDates,
    startDate,
    endDate
}: VitalSignsHeaderProps): JSX.Element {
    return (
        <CRow className="mt-2 mb-2 m-0 justify-content-between">
            <CCol sm={3}>
                <AppTabs
                    tabsClassName="progress-note-tabs"
                    activeValue={1}
                    tabs={NewTabs([t("progressnote.labels.vitalsigns")])}
                    labeluppercase={false}
                />
            </CCol>
            <CCol sm={8} className="d-inline-flex align-items-center justify-content-end mt-2">
                {
                    hadCreatePermission &&
                    <button
                        className="float-right add-button-item chart-btn-add m-2"
                        onClick={handleOpenAddVital}
                    >
                        {t("progressnote.labels.addvital")} <AddIcon fontSize="small" style={{ color: "#279500" }} />
                    </button>
                }
                <div
                    className="arrow-button"
                    onClick={() => modifyVitalDates(true)}
                >
                    <img className="dark-image" src={leftdatevital} alt="prev"/>
                </div>
                <div style={{ border: '1px solid #D9D9D9', padding: '12.5px' }}>
                    <span style={{ marginRight: '6.25px', fontWeight: 'bold' }}>7 Days</span>
                    <span style={{ marginLeft: '6.25px', fontWeight: 'bold', color: "#179AD3" }}>
                        {getFormattedDate(startDate)} - {getFormattedDate(endDate)}
                    </span>
                </div>
                <div
                    className="arrow-button"
                    onClick={() => modifyVitalDates(false)}
                >
                    <img className="dark-image" src={rightdatevital} alt="next"/>
                </div>
            </CCol>
        </CRow>
    );
}