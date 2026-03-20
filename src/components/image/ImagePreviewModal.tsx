import React, { useState } from 'react';
import {
    CModal,
    CModalHeader,
    CModalTitle,
    CModalBody,
    CModalFooter,
    CButton,
    CImage,
} from '@coreui/react-pro';

interface ImagePreviewModalProps {
    visible: boolean;
    onClose: () => void;
    imageSrc: string;
    title?: string;
}

const MIN_ZOOM = 1; // Minimum zoom level 1x
const MAX_ZOOM = 3; // Maximum zoom level 3x

export function ImagePreviewModal({
    visible,
    onClose,
    imageSrc,
    title = "Document Preview",
}: ImagePreviewModalProps) {
    const [imageZoom, setImageZoom] = useState(MIN_ZOOM);
    const [imagePosition, setImagePosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

    const handleZoomIn = () => {
        setImageZoom(prev => Math.min(prev + 0.5, MAX_ZOOM));
    };

    const handleZoomOut = () => {
        setImageZoom(prev => {
            const newZoom = Math.max(prev - 0.5, MIN_ZOOM);
            // Reset position when zooming back to original size
            if (newZoom === 1) {
                setImagePosition({ x: 0, y: 0 });
            }
            return newZoom;
        });
    };

    const handleResetZoom = () => {
        setImageZoom(1);
        setImagePosition({ x: 0, y: 0 }); // Reset position when resetting zoom
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        if (imageZoom > 1) {
            e.preventDefault();
            e.stopPropagation();
            setIsDragging(true);
            setDragStart({
                x: e.clientX - imagePosition.x,
                y: e.clientY - imagePosition.y
            });
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isDragging && imageZoom > MIN_ZOOM) {
            e.preventDefault();
            setImagePosition({
                x: e.clientX - dragStart.x,
                y: e.clientY - dragStart.y
            });
        }
    };

    const handleMouseUp = (e: React.MouseEvent) => {
        if (imageZoom > MIN_ZOOM) {
            e.preventDefault();
        }
        setIsDragging(false);
    };

    const handleModalClose = () => {
        // Reset zoom and position when closing modal
        setImageZoom(MIN_ZOOM);
        setImagePosition({ x: 0, y: 0 });
        onClose();
    };

    return (
        <CModal visible={visible} onClose={handleModalClose} size="xl">
            <CModalHeader>
                <CModalTitle>{title}</CModalTitle>
            </CModalHeader>
            <CModalBody style={{ padding: 0, display: 'flex', flexDirection: 'column', maxHeight: '80vh' }}>
                {/* Fixed zoom controls at the top */}
                <div className="text-center p-3" style={{ 
                    borderBottom: '1px solid #dee2e6', 
                    backgroundColor: '#f8f9fa',
                    position: 'sticky',
                    top: 0,
                    zIndex: 10
                }}>
                    <CButton 
                        color="primary" 
                        variant="outline" 
                        size="sm" 
                        onClick={handleZoomIn}
                        className="me-2"
                        disabled={imageZoom >= MAX_ZOOM}
                    >
                        Zoom In
                    </CButton>
                    <CButton 
                        color="primary" 
                        variant="outline" 
                        size="sm" 
                        onClick={handleZoomOut}
                        className="me-2"
                        disabled={imageZoom <= MIN_ZOOM}
                    >
                        Zoom Out
                    </CButton>
                    <CButton 
                        color="secondary" 
                        variant="outline" 
                        size="sm" 
                        onClick={handleResetZoom}
                    >
                        Reset Zoom
                    </CButton>
                    <span className="ms-3 small text-muted">Zoom: {Math.round(imageZoom * 100)}%</span>
                    <span className="ms-2 small text-info" style={{ display: 'inline-block', width: '160px', textAlign: 'left' }}>
                        {imageZoom > MIN_ZOOM ? 'Click and drag to move image' : ''}
                    </span>
                </div>
                {/* Scrollable image area */}
                <div className="text-center" style={{ 
                    flex: 1, 
                    overflow: 'auto', 
                    position: 'relative'
                }}>
                    <div
                        style={{
                            position: 'relative',
                            display: 'inline-block',
                            cursor: imageZoom > MIN_ZOOM ? (isDragging ? 'grabbing' : 'grab') : 'default'
                        }}
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                    >
                        <CImage 
                            src={imageSrc}
                            style={{
                                maxWidth: 'none',
                                maxHeight: 'none',
                                width: `${imageZoom * 100}%`,
                                objectFit: 'contain',
                                transform: `translate(${imagePosition.x}px, ${imagePosition.y}px)`,
                                userSelect: 'none',
                                pointerEvents: imageZoom > MIN_ZOOM ? 'auto' : 'none'
                            }}
                            draggable={false}
                            onDragStart={(e) => e.preventDefault()}
                            onContextMenu={(e) => e.preventDefault()}
                        />
                    </div>
                </div>
            </CModalBody>
            <CModalFooter>
                <CButton 
                    color="secondary" 
                    onClick={handleModalClose}
                >
                    Close
                </CButton>
            </CModalFooter>
        </CModal>
    );
}