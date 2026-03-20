import appsettings from '../../../appsettings';
import endpoints from '../../../services/endpoints.json';

/**
 * Opens a PDF document in a new browser tab
 */
export const openPDFInBrowser = (documentId: string): void => {
    const pdfUrl = `${appsettings.API_URL}${endpoints.GET_PERSON_DOCUMENT_FILE}/${documentId}?${Math.random()}`;
    window.open(pdfUrl, '_blank');
};
