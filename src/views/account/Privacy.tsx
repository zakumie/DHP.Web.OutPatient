import { cilDescription } from "@coreui/icons";
import CIcon from "@coreui/icons-react";
import { CCard, CCardHeader, CCardBody, CAccordion, CAccordionBody, CAccordionHeader, CAccordionItem } from "@coreui/react-pro";
import { t } from "i18next";
import configData from '../../config.json'

export default function Privacy() {
    return (
    <CCard style={{ padding: "12px" }}>
        <div style={{ fontSize: "14px", fontWeight: "bold" }}>{t('profile.tabs.privacy')}</div>
        <CCardBody>
            <CAccordion>
                <CAccordionItem className="session-item" itemKey={1}>
                    <CAccordionHeader><CIcon icon={cilDescription} size={"xl"} /><span style={{ marginLeft: "4px" }}>{t('profile.labels.privacypolicyheader')}</span></CAccordionHeader>
                    <CAccordionBody>
                        <span className="d-flex justify-content-between align-items-center">
                            <span>{t('profile.labels.privacypolicytab')}</span>
                            <a style={{ color: "#00E" }} href={configData.PRIVACY_URL} rel="noreferrer" target={"_blank"}>{t('global.buttons.text.view')}</a>
                        </span>
                    </CAccordionBody>
                </CAccordionItem>
                <CAccordionItem className="session-item" itemKey={2}>
                    <CAccordionHeader><CIcon icon={cilDescription} size={"xl"} /><span style={{ marginLeft: "4px" }}>{t('profile.labels.termsheader')}</span></CAccordionHeader>
                    <CAccordionBody>
                        <span className="d-flex justify-content-between align-items-center">
                            <span>{t('profile.labels.termstab')}</span>
                            <a style={{ color: "#00E" }} href={configData.TERMS_URL} rel="noreferrer" target={"_blank"}>{t('global.buttons.text.view')}</a>
                        </span>
                    </CAccordionBody>
                </CAccordionItem>
            </CAccordion>
        </CCardBody>
    </CCard>)
}