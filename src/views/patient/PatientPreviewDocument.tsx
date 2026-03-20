import { VFC } from 'react';
import { Page, Document, Text, Image } from '@react-pdf/renderer';
import moment from 'moment';
import { t } from 'i18next';

import { Header } from './DocumentSections/Header';
import { Demographics } from './DocumentSections/Demographics';
import { PreviewAddress } from './DocumentSections/PreviewAddress';
import { PreviewCommunication } from './DocumentSections/PreviewCommunication';
import { PreviewContact } from './DocumentSections/PreviewContact';
import { PreviewInsurance } from './DocumentSections/PreviewInsurance';
import { sharedStyles } from "./sharedStyles";
import { getLocalTimeZoneAbbreviation } from '../../helpers/GlobalHelper';
import configData from '../../config.json';
import { CurrentUserProvider } from 'modules/current-user';
import { User } from 'services/AdministrationService';
import brandLogoDefault from '../../assets/images/brand/Aarista-Logo.png';

interface PatientPreviewDocumentProps {
    user: User;
    patient: any;
    references: any;
    brandLogo: string;
}

export const PatientPreviewDocument: VFC<any> = (props: PatientPreviewDocumentProps) => {
    const {
        user,
        patient,
        references,
        brandLogo
    } = props;
    const generatedDate = new Date();
    const timeZone = getLocalTimeZoneAbbreviation(generatedDate);
    return (
        <Document>
            <CurrentUserProvider value={user}>
            <Page size='LETTER' style={sharedStyles.page}>
                <Header  patient={patient} references={references} brandLogo={brandLogo}/>
                <Demographics  patient={patient} references={references} />       
                <PreviewAddress  patient={patient} references={references} />         
                <PreviewCommunication  patient={patient} references={references} />   
                <PreviewContact  patient={patient} references={references} />   
                <PreviewInsurance  patient={patient} references={references} />   
                <Text style={sharedStyles.pageHeaderLeft} fixed>
                    {`${t('encountermanager.labels.patient')}: ${patient?.firstname}${patient?.middlename ? ` ${patient?.middlename}` : ''} ${patient?.lastname}`}
                </Text>
                <Image source={brandLogoDefault} style={sharedStyles.pageHeaderLogo} fixed />
                <Text style={sharedStyles.pageFooterLeft} fixed>
                    {`${t('global.labels.created')} ${t('global.labels.on')} ${moment.utc(generatedDate).local().format(`${configData.DEFAULT_DATE_FORMAT} ${configData.DEFAULT_TIME_FORMAT}`)} ${timeZone}`}
                </Text>
                <Text style={sharedStyles.pageFooterRight} render={({ pageNumber, totalPages }) => (
                    `${t('global.labels.page')} ${pageNumber} / ${totalPages}`
                )} fixed />
            </Page>
            </CurrentUserProvider>
        </Document>
    );
};

