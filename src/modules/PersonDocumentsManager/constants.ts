export const IMAGE_EXTENSIONS_NATIVELY_BROWSER_SUPPORTED = [
    'jpg',
    'jpeg',
    'png',
    'webp',
];

export const IMAGE_EXTENSIONS_NOT_NATIVELY_BROWSER_SUPPORTED = [
    'heic',
    'heif',
    'bmp',
    'tiff',
    'tif',
]

export const SUPPORTED_IMAGE_EXTENSIONS = [
    ...IMAGE_EXTENSIONS_NATIVELY_BROWSER_SUPPORTED,
    ...IMAGE_EXTENSIONS_NOT_NATIVELY_BROWSER_SUPPORTED
];

export const IMAGE_MIME_TYPES_NATIVELY_BROWSER_SUPPORTED = IMAGE_EXTENSIONS_NATIVELY_BROWSER_SUPPORTED
    .map(ext => `image/${ext}`);

export const IMAGE_MIME_TYPES_NOT_NATIVELY_BROWSER_SUPPORTED = IMAGE_EXTENSIONS_NOT_NATIVELY_BROWSER_SUPPORTED
    .map(ext => `image/${ext}`);

export const SUPPORTED_IMAGE_MIME_TYPES = [
    ...IMAGE_MIME_TYPES_NATIVELY_BROWSER_SUPPORTED,
    ...IMAGE_MIME_TYPES_NOT_NATIVELY_BROWSER_SUPPORTED
];

// The browser detects the File MIME types for HEIC incorrectly (like application/octet-stream)
// so I need to add them manually
export const EXTENSION_TO_MIME_TYPE: Record<string, string> = {
    '.heic': 'image/heic',
    '.heif': 'image/heif',
};