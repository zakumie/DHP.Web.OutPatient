import { CCard, CCardBody } from "@coreui/react-pro";
import { t } from "i18next";
import configData from '../../config.json'
import { useSelector } from "react-redux";
import { getUserClaimValueOrDefault, isCurrentlyDST } from "helpers/UserHelper";
import { useEffect, useState } from "react";
import ReferenceService, { Reference } from "services/ReferenceService";
import { useService } from "contexts/ServicesContext";
import { getFirstLetters } from "helpers/GlobalHelper";
import { userSelector } from "selectors/rootSelectors";
import LiveHelpOutlinedIcon from '@mui/icons-material/LiveHelpOutlined';

export default function Support() {
    
    const user = useSelector(userSelector);
    const [regions, setRegions] = useState<Reference[]>([])
    const [options, setOptions] = useState({
        start: "7 a.m.",
        end: "5 p.m.",
        timezone: "PST"
    })
    const referenceService = useService(ReferenceService)

    useEffect(() => {
        const getRegions = async () => {
            const regions = await referenceService.GetReferencesByTypeName(configData.REFERENCE_TYPES.USTIMEZONE)
            setRegions(regions)
        }
        getRegions()
    }, [referenceService])

    useEffect(() => {
        const isDST = isCurrentlyDST()
        const timeOffset = getUserClaimValueOrDefault<number>(user.claims, "region") 
        const timeOffsetFactoringDST = (isDST ? timeOffset + 1 : timeOffset) * -1
        const startTime = isDST ? 14 : 15
        const targetRegion = regions.find(region => region.orderby !== null && region.orderby === timeOffset)
        const regionAbbreviation = targetRegion ? getFirstLetters(targetRegion.value) : "PST"
        setOptions({
            start: `${startTime - timeOffsetFactoringDST} a.m.`,
            end: `${(startTime + 10 - timeOffsetFactoringDST) % 12} p.m.`,
            timezone: regionAbbreviation
        })
    }, [user.claims, regions])

    return (
        <CCard style={{ padding: "12px" }}>
            <div style={{ fontWeight: "bold", fontSize: "14px" }}>{t('profile.tabs.support')}</div>
            <CCardBody>
                <div className="d-flex align-items-center" style={{ gap: "4px" }}><LiveHelpOutlinedIcon/> <b>{t('profile.labels.helpDesk')}</b></div>
                <br />
                {t('profile.labels.workinghours', options)}
                <br />
                {t('profile.labels.supportmessage')} <a style={{ color: "#00E" }} href={`mailto:${configData.SUPPORT_EMAIL}`}>{`${configData.SUPPORT_EMAIL}`}</a>
            </CCardBody>        
        </CCard>
    )
}