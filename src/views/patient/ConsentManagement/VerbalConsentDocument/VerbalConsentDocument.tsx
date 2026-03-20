import HealthGorillaDocumentPDFViewer from "components/healthGorilla/components/HealthGorillaDocumentPDFViewer";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import {
    Document,
    Page,
    pdf,
    Text,
} from '@react-pdf/renderer';
import moment from "moment";

export type VerbalPdfRef = {
    getDocument: () => Promise<Blob>;
    getUrl: () => string|null;
}

type VerbalConsentDocumentProps = {
    userName: string;
    greeting: string;
}

const VerbalConsentDocument = forwardRef<VerbalPdfRef, VerbalConsentDocumentProps>((props, ref) => {
    const [documentUrl, setDocumentUrl] = useState<string|null>(null);
    const documentRef = useRef<Blob|null>(null);
    const documentUrlRef = useRef<string|null>(null);

    useImperativeHandle(ref, () => ({
        getDocument: async () => {
            if(documentRef.current) return documentRef.current;
            if(!documentUrlRef.current) throw new Error('Document not ready');

            return await (await fetch(documentUrlRef.current)).blob();
        },
        getUrl: () => {
            return documentUrlRef.current;
        },
    }));

    return (
        <HealthGorillaDocumentPDFViewer 
            key={`verbal-doc`}
            data={documentUrl}
        />
    );
});

export default VerbalConsentDocument;