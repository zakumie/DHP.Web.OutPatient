import { useState, useEffect, useRef } from 'react';
import { Document, Page } from 'react-pdf';
import type { PDFDocumentProxy } from 'pdfjs-dist';

export type PDFFile = string | File | Blob | null;

const HealthGorillaDocumentPDFViewer = ({ 
    key, 
    data, 
} : { 
    key?: string, 
    data: PDFFile, 
}) => {
    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const [pageWidth, setPageWidth] = useState<number>();
    const [numPages, setNumPages] = useState<number>();

    const handleScreenChange = () => {
        if (wrapperRef.current) {
            setPageWidth(wrapperRef.current.offsetWidth - 20 || 0);
        }
    };

    useEffect(() => {
        handleScreenChange();
        window.addEventListener("resize",handleScreenChange);

        return () => {
            window.removeEventListener("resize", handleScreenChange);
        }
    },[])

    const onDocumentLoadSuccess = ({ numPages: nextNumPages }: PDFDocumentProxy): void => {
        setNumPages(nextNumPages);
    }

    return (
        <div ref={wrapperRef}>
            <Document 
                key={key}
                file={data} 
                onLoadSuccess={onDocumentLoadSuccess}                
                >
                {Array.from(new Array(numPages), (el, index) => (
                    <div key={`page_${index + 1}`} style={{ padding: '10px', backgroundColor: 'gray' }}>
                        <Page
                            pageNumber={index + 1}
                            renderTextLayer={false}
                            renderAnnotationLayer={false}
                            width={pageWidth}
                        />
                    </div>
                ))}
            </Document>
        </div>
    )
}

export default HealthGorillaDocumentPDFViewer;
