import { getError, getSuccess, Result } from "services/CommonApi.util";
import confidData from "config.json";

const allowedMimeTypes = [
    'image/jpeg', 
    'image/png', 
    'image/webp'
];

const MAX_SIZE = confidData.MAX_PERSON_PHOTO_SIZE_MB * 1024 * 1024;

const imageSignatures = {
    jpg: [0xFF, 0xD8, 0xFF],
    png: [0x89, 0x50, 0x4E, 0x47],
    webp: [0x52, 0x49, 0x46, 0x46],
  };

export const isAllowedImage = async (file: File): Promise<Result<void>> => {
    if(!file){
        return getError({description: "No file selected."});
    }
    if(file.size === 0){
        return getError({description: "File size is zero."});
    }
    if(file.size > MAX_SIZE){
        return getError({description: `File size exceeds the maximum allowed (${confidData.MAX_PERSON_PHOTO_SIZE_MB} MB).`});
    }
    if(!allowedMimeTypes.includes(file.type)){
        return getError({description: "Invalid file type."});
    }

    const buff = await file.slice(0, 8).arrayBuffer();
    const bytes = new Uint8Array(buff);

    const isValidSignature = Object.values(imageSignatures).some(signature => signature.every((byte, index) => bytes[index] === byte));
    if(!isValidSignature){
        return getError({description: "File signature does not match allowed image types."});
    }

    return getSuccess(undefined);
};
