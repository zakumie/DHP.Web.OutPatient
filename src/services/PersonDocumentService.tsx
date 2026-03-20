import configData from './endpoints.json'
import CommonApi from './CommonApi'
import appsettings from "../appsettings";
import endpoints from "./endpoints.json";

export interface PersonDocument {
    id: string;
    personId: string;
    documentCategoryRefId: number;
    providerOrgId?: string | null;
    description?: string | null;
    documentUrl?: string | null;
    documentMimeType?: string | null;
    createdDate: string;
    updatedDate?: string | null;
}

export interface PersonDocumentRequest {
    id?: string;
    personId: string;
    documentCategoryRefId: number;
    providerOrgId: string;
    description?: string;
}

export type PersonDocumentFormData = FormData & {
    append<K extends keyof PersonDocumentRequest>(name: K, value: PersonDocumentRequest[K]): void;
    append(name: 'File', value: File, fileName?: string): void;
};

export default class PersonDocumentService extends CommonApi {
    static getDocumentUrl(documentId: string, isPreview: boolean = false): string {
        return `${appsettings.API_URL}${isPreview ? endpoints.GET_PERSON_DOCUMENT_PREVIEW : endpoints.GET_PERSON_DOCUMENT_FILE}/${documentId}?${Math.random()}`;
    }

    static getDocumentPreviewUrl(documentId: string): string {
        return PersonDocumentService.getDocumentUrl(documentId, true);
    }

    createDocument = async (
        formData: PersonDocumentFormData,
        onUploadProgress?: (progress: number) => void,
        abortSignal?: AbortSignal
    ): Promise<PersonDocument> => {
        const client = this.init();
        
        const config: any = {
            signal: abortSignal,
        };

        if (onUploadProgress) {
            config.onUploadProgress = (progressEvent: any) => {
                if (progressEvent.lengthComputable) {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    onUploadProgress(percentCompleted);
                }
            };
        }

        const { data } = await client.post(configData.CREATE_PERSON_DOCUMENT, formData, config);
        
        return data;
    }

    updateDocument = async (
        formData: PersonDocumentFormData,
        onUploadProgress?: (progress: number) => void,
        abortSignal?: AbortSignal
    ): Promise<PersonDocument> => {
        const client = this.init();
        
        const config: any = {
            signal: abortSignal,
        };

        if (onUploadProgress) {
            config.onUploadProgress = (progressEvent: any) => {
                if (progressEvent.lengthComputable) {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    onUploadProgress(percentCompleted);
                }
            };
        }

        const { data } = await client.put(configData.UPDATE_PERSON_DOCUMENT, formData, config);

        return data;
    }

    getDocumentsByPerson = async (personId: string): Promise<PersonDocument[]> => {
        const { data } = await this.get(`${configData.GET_PERSON_DOCUMENTS}/${personId}`);
        
        return data;
    }

    getDocumentFile = async (documentId: string): Promise<Blob> => {
        const response = await this.getWithBlob(`${configData.GET_PERSON_DOCUMENT_FILE}/${documentId}`);
        return response.data;
    }

    getDocumentPreviewAsBase64 = async (documentId: string): Promise<string> => {
        const { data } = await this.get(`${configData.GET_PERSON_DOCUMENT_PREVIEW}/${documentId}?returnBase64=true`);
        return data;
    }

    deleteDocument = async (id: string): Promise<boolean> => {
        const { data } = await this.delete(`${configData.DELETE_PERSON_DOCUMENT}/${id}`);
        
        return data;
    }
}
