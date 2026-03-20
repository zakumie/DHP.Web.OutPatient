import React, { useState, useRef, useEffect } from 'react';
import {
    CModal,
    CModalHeader,
    CModalTitle,
    CModalBody,
    CModalFooter,
    CButton,
    CRow,
    CCol,
    CAlert
} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilCamera, cilTrash } from '@coreui/icons';

interface TakeImagesModalProps {
    visible: boolean;
    maxImages: number;
    onImagesCapture: (images: string[]) => void;
    onCancel: () => void;
}

export function TakeImagesModal({
    visible,
    maxImages = 1,
    onImagesCapture,
    onCancel
}: TakeImagesModalProps) {
    const [capturedImages, setCapturedImages] = useState<string[]>([]);
    const [isStreaming, setIsStreaming] = useState(false);
    const [error, setError] = useState<string>('');
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    useEffect(() => {
        if (visible) {
            startCamera();
        } else {
            stopCamera();
        }

        return () => {
            stopCamera();
        };
    }, [visible]);

    const startCamera = async () => {
        try {
            setError('');
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: 'environment' // Prefer back camera on mobile
                } 
            });
            
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                streamRef.current = stream;
                setIsStreaming(true);
            }
        } catch (err) {
            console.error('Error accessing camera:', err);
            setError('Unable to access camera. Please ensure camera permissions are granted.');
        }
    };

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        setIsStreaming(false);
    };

    const captureImage = () => {
        if (!videoRef.current || !canvasRef.current || capturedImages.length >= maxImages) {
            return;
        }

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        if (!context) return;

        // Set canvas dimensions to match video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Draw the video frame to canvas
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Convert canvas to data URL
        const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8);
        
        setCapturedImages(prev => [...prev, imageDataUrl]);
    };

    const deleteImage = (index: number) => {
        setCapturedImages(prev => prev.filter((_, i) => i !== index));
    };

    const handleNext = () => {
        if (capturedImages.length > 0) {
            onImagesCapture(capturedImages);
        }
    };

    const handleCancel = () => {
        setCapturedImages([]);
        onCancel();
    };

    const canCaptureMore = capturedImages.length < maxImages;

    return (
        <CModal 
            visible={visible} 
            onClose={handleCancel} 
            size="xl" 
            backdrop="static"
            className="take-images-modal"
            style={{ zIndex: 1060 }} // Higher z-index to appear on top of other modals
        >
            <CModalHeader>
                <CModalTitle>
                    Take Images ({capturedImages.length}/{maxImages})
                </CModalTitle>
            </CModalHeader>
            <CModalBody>
                {error && (
                    <CAlert color="danger" className="mb-3">
                        {error}
                    </CAlert>
                )}

                {/* Camera Interface */}
                <div className="mb-4">
                    <div className="position-relative">
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className="w-100 rounded"
                            style={{ 
                                maxHeight: '400px',
                                objectFit: 'cover',
                                backgroundColor: '#000'
                            }}
                        />
                        
                        {/* Capture Button Overlay */}
                        {isStreaming && (
                            <div 
                                className="position-absolute bottom-0 start-50 translate-middle-x mb-3"
                            >
                                <CButton
                                    color="primary"
                                    size="lg"
                                    shape="rounded-pill"
                                    onClick={captureImage}
                                    disabled={!canCaptureMore}
                                    style={{ width: '80px', height: '80px' }}
                                >
                                    <CIcon icon={cilCamera} size="xl" />
                                </CButton>
                            </div>
                        )}
                        
                        {/* Loading State */}
                        {!isStreaming && !error && (
                            <div className="position-absolute top-50 start-50 translate-middle text-white">
                                <div className="text-center">
                                    <div className="spinner-border" role="status">
                                        <span className="visually-hidden">Loading camera...</span>
                                    </div>
                                    <div className="mt-2">Starting camera...</div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Hidden canvas for image capture */}
                <canvas ref={canvasRef} style={{ display: 'none' }} />

                {/* Preview Area */}
                {capturedImages.length > 0 && (
                    <div>
                        <h5 className="mb-3">Captured Images</h5>
                        <CRow>
                            {capturedImages.map((image, index) => (
                                <CCol xs={6} md={4} lg={3} key={index} className="mb-3">
                                    <div className="position-relative">
                                        <img
                                            src={image}
                                            alt={`Captured ${index + 1}`}
                                            className="img-fluid rounded shadow-sm"
                                            style={{ 
                                                width: '100%',
                                                height: '120px',
                                                objectFit: 'cover'
                                            }}
                                        />
                                        <CButton
                                            size="sm"
                                            color="danger"
                                            className="position-absolute top-0 end-0 m-1"
                                            onClick={() => deleteImage(index)}
                                        >
                                            <CIcon icon={cilTrash} size="sm" />
                                        </CButton>
                                    </div>
                                </CCol>
                            ))}
                        </CRow>
                    </div>
                )}

                {/* Instructions */}
                <div className="text-center text-muted mt-3">
                    {canCaptureMore ? (
                        <p>
                            Click the camera button to capture an image. 
                            You can capture up to {maxImages} image{maxImages > 1 ? 's' : ''}.
                        </p>
                    ) : (
                        <p>
                            Maximum number of images captured. 
                            Click "Next" to proceed or delete images to capture more.
                        </p>
                    )}
                </div>
            </CModalBody>
            <CModalFooter>
                <CButton color="secondary" onClick={handleCancel}>
                    Cancel
                </CButton>
                <CButton 
                    color="primary" 
                    onClick={handleNext}
                    disabled={capturedImages.length === 0}
                >
                    Next ({capturedImages.length})
                </CButton>
            </CModalFooter>
        </CModal>
    );
}