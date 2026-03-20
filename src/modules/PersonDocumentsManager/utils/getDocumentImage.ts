import PersonDocumentService from "../../../services/PersonDocumentService";

import { isSupportedImageUrl } from "./file/isSupportedImage";

export const getDocumentImage = (
    documentId: string,
    documentUrl: string | undefined | null,
    isPreview: boolean = false,
): string | null => {
    const isImage = documentUrl ? isSupportedImageUrl(documentUrl) : false;

    if (documentUrl && isImage) {
        return PersonDocumentService.getDocumentUrl(documentId, isPreview);
    }

    // Return null for non-image documents - DocumentIcon will be used as fallback
    return null;
};
