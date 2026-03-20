import { CCard, CCardBody } from "@coreui/react-pro";
import { t } from "i18next";
import { useState, useEffect, Dispatch, SetStateAction, ChangeEvent } from "react";
import { getReferencesByType } from "../../helpers/GlobalHelper";
import configData from "../../config.json"
import ReferenceService, { Reference } from "../../services/ReferenceService";
import { Severity } from "../../components/notifications/GeneralSnackBar";
import UserService from "../../services/UserService";
import { useSelector } from "react-redux";
import { KeyValuePair } from "../../services/AdministrationService";
import store from "../../store";
import { storeUser } from "../../actions/authActions";
import { useMultiState } from "../../hooks/useMultiState";
import LanguageIcon from '@mui/icons-material/Language';
import { SelectDropdown } from "components/dropdown/SelectDropdown";
import { userSelector } from "selectors/rootSelectors";
import { useAlert } from "hooks/useAlert";

export default function LanguagesAndRegions() {

    const user = useSelector(userSelector)

    const initialState = {
        loading: true,
        references: [] as Reference[],
        regions: [] as Reference[],
        timeFormats: [] as Reference[],
        dateFormats: [] as Reference[],
        displayLanguages: [] as Reference[]
    }
    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState)

    const [region, setRegion] = useState((user?.claims?.filter((claim: KeyValuePair) => claim.key === "region")[0] ?? [{ key: "default", value: "-6" }][0]).value);
    const [timeFormat, setTimeFormat] = useState((user?.claims?.filter((claim: KeyValuePair) => claim.key === "time_format")[0] ?? [{ key: "default", value: "hh:mm a" }][0]).value);
    const [dateFormat, setDateFormat] = useState((user?.claims?.filter((claim: KeyValuePair) => claim.key === "date_format")[0] ?? [{ key: "default", value: "MM/dd/yyyy" }][0]).value);
    const [displayLanguage, setDisplayLanguage] = useState((user?.claims?.filter((claim: KeyValuePair) => claim.key === "display_language")[0] ?? [{ key: "default", value: "en" }][0]).value);

    const alert = useAlert()
    const referencesService = new ReferenceService();
    const userService = new UserService();

    const onChange = async (event: ChangeEvent<HTMLSelectElement>, claimType: string, changeValue: Dispatch<SetStateAction<string>>) => {
        changeValue(event.target.value);
        if (await userService.SetUserClaim({ key: claimType, value: event.target.value })) {
            let claims = await userService.GetUserClaims();
            user.claims = claims;
            store.dispatch(storeUser(user));
            alert(Severity.Success, t('profile.notifications.confirmsettingchange'))
        };
    }

    const FetchData = async () => {
        let refs: Reference[] = []
        if (componentState.references.length === 0) {
            refs = await referencesService.GetReferences();
            handleIndividualChange(refs, "references")
        }
        handleMultipleChange({
            regions: getReferencesByType(refs, configData.REFERENCE_TYPES.USTIMEZONE),
            dateFormats: getReferencesByType(refs, configData.REFERENCE_TYPES.USERDATEFORMAT),
            timeFormats: getReferencesByType(refs, configData.REFERENCE_TYPES.USERTIMEFORMAT),
            displayLanguages: getReferencesByType(refs, configData.REFERENCE_TYPES.USERDISPLAYLANGUAGE)
        })
    };

    useEffect(() => {
        if (componentState.loading) {
            FetchData();
        }
        handleIndividualChange(false, "loading")
        // eslint-disable-next-line
    }, [componentState.loading])

    return (
        <CCard style={{ padding: "12px" }}>
            <div style={{ fontWeight: "bold", fontSize: "14px" }}>{t('profile.tabs.languagesandregions')}</div>
            <CCardBody>
                <div className="d-flex align-items-center" style={{ gap: "10px" }}>
                    <div><LanguageIcon/> <b>{t('profile.labels.languagesheader')}</b></div>
                    <SelectDropdown id="defaultLanguage" style={{ maxWidth: "200px" }} value={displayLanguage} onChange={e => onChange(e, "display_language", setDisplayLanguage)}>
                        {
                            componentState.displayLanguages.map((item, index) => <option value={item.value} key={index}>{item.text}</option>)
                        }
                    </SelectDropdown>
                </div>
                <hr/>
                <div><LanguageIcon/> <b>{t('profile.labels.regionsheader')}</b></div>
                <div style={{ marginTop: "10px", marginBottom: "4px" }}>{t('profile.labels.regionsintrotext')}</div>
                <SelectDropdown id="defaultRegion" style={{ maxWidth: "450px" }} value={region} onChange={e => onChange(e, "region", setRegion)}>
                    {
                        componentState.regions.map((item, index) => <option value={item.orderby!} key={index}>{item.text}</option>)
                    }
                </SelectDropdown>
                <div style={{ marginTop: "10px", marginBottom: "4px" }}>{t('profile.labels.dateformatintrotext')}</div>
                <SelectDropdown className="mb-3" id="dateFormat" style={{ maxWidth: "450px" }} value={dateFormat} onChange={e => onChange(e, "date_format", setDateFormat)}>
                    {
                        componentState.dateFormats.map((item, index) => <option value={item.value} key={index}>{item.text}</option>)
                    }
                </SelectDropdown>
                <div style={{ marginTop: "10px", marginBottom: "4px" }}>{t('profile.labels.timeformatintrotext')}</div>
                <SelectDropdown id="timeFormat" style={{ maxWidth: "450px" }} value={timeFormat} onChange={e => onChange(e, "time_format", setTimeFormat)}>
                    {
                        componentState.timeFormats.map((item, index) => <option value={item.value} key={index}>{item.text}</option>)
                    }
                </SelectDropdown>
            </CCardBody>
        </CCard>
    )
}