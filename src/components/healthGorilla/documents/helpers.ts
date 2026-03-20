import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import logo from 'assets/images/brand/Aarista-Logo.png';

const copyrightKeyword = 'Printed from Health Gorilla Secure Clinical Network. Copyright';
const PatientInformationKeyword = 'PATIENT INFORMATION';
const PatientRecordKeyword = 'Patient Record';
const SourceKeyword = 'Source:';
const ReceivedKeyword = 'Received:';

const findPatientNamePosition = (textContent: any): { y: number; x: number; height: number } | null => {
    let position = null;

    for (let i = 0; i < textContent.items.length; i++) {
        const item = textContent.items[i];
        if (item.str.includes(PatientInformationKeyword)) {
            const patientNameItem = textContent.items[i+2];
            if(patientNameItem) {
                position = {
                    y: patientNameItem.transform[5],
                    x: patientNameItem.transform[4],
                    height: patientNameItem.height
                };
                break;
            }
        }
    }

    return position;
};

const findPatientRecordPosition = (textContent: any): { y: number; x: number; height: number } | null => {
    let position = null;

    for (let i = 0; i < textContent.items.length; i++) {
        const item = textContent.items[i];
        if (item.str.includes(PatientRecordKeyword)) {
            if(item) {
                position = {
                    y: item.transform[5],
                    x: item.transform[4],
                    height: item.height
                };
                break;
            }
        }
    }

    return position;
};

const findSourceName = (textContent: any): string | null => {
    let sourceText = null;
    for (let i = 0; i < textContent.items.length; i++) {
        const item = textContent.items[i];
        if (item.str.includes(SourceKeyword)) {
            const { str } = textContent.items[i+2];
            if(str) {
                sourceText = str;
                break;
            }
        }
    }
    return sourceText;
}

const findReceivedData = (textContent: any): string | null => {
    let receivedText = null;
    for (let i = 0; i < textContent.items.length; i++) {
        const item = textContent.items[i];
        if (item.str.includes(ReceivedKeyword)) {
            const { str } = textContent.items[i+2];
            if(str) {
                receivedText = str.split(" ")[0];;
                break;
            }
        }
    }
    return receivedText;
}

export const modifyPdf = async (arrayBuffer: ArrayBuffer, patientName: string | null): Promise<string> => {
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    const pdfjsDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const pages = pdfDoc.getPages();

    // prepare logo image
    const pngImageBytes = await fetch(logo).then((res) => res.arrayBuffer());
    const pngImage = await pdfDoc.embedPng(pngImageBytes);
    const pngDims = pngImage.scale(0.5);

    const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
    const timesRomanFontBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)
    const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

    for (let i = 0; i < pages.length; i++) {
        const pdfjsPage = await pdfjsDoc.getPage(i + 1);
        const textContent = await pdfjsPage.getTextContent();

        if(patientName) {
            const patientNamePosition = findPatientNamePosition(textContent);
            const patientNamePageHeaderPosition = findPatientRecordPosition(textContent);
            const { width } = pages[i].getSize();

            if(patientNamePosition) {
                pages[i].drawRectangle({
                    x: patientNamePosition.x,
                    y: patientNamePosition.y - 2,
                    width: 160,
                    height: patientNamePosition.height,
                    color: rgb(1, 1, 1),
                    opacity: 1
                });

                pages[i].drawText(patientName, {
                    x: patientNamePosition.x,
                    y: patientNamePosition.y,
                    size: patientNamePosition.height,
                    lineHeight: patientNamePosition.height,
                    maxWidth: 160,
                    color: rgb(0, 0, 0),
                    font: helveticaBold,
                });
            }

            if(patientNamePageHeaderPosition) {

                const sourceName = findSourceName(textContent);
                const receivedData = findReceivedData(textContent);

                const pageHeaderText = `${patientName} ${sourceName ?? ''} ${PatientRecordKeyword} ${receivedData ?? ''}`;

                const textWidth = timesRomanFont.widthOfTextAtSize(pageHeaderText, patientNamePageHeaderPosition.height);
                pages[i].drawRectangle({
                    x: 0,
                    y: patientNamePageHeaderPosition.y - 2,
                    width: width,
                    height: patientNamePageHeaderPosition.height,
                    color: rgb(1, 1, 1),
                    opacity: 1
                });

                pages[i].drawText(pageHeaderText, {
                    x: width - 37 - textWidth,
                    y: patientNamePageHeaderPosition.y,
                    size: patientNamePageHeaderPosition.height,
                    lineHeight: patientNamePageHeaderPosition.height,
                    maxWidth: width,
                    color: rgb(0, 0, 0),
                    font: timesRomanFont,
                });
            }
        }
    }

    const pdfDataUri = await pdfDoc.saveAsBase64({ dataUri: true });
    return pdfDataUri;
};
