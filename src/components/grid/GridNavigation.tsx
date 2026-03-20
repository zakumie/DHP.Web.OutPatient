import React from "react";
import { CSmartPagination, CFormSelect, CRow, CCol } from "@coreui/react-pro";
import { t } from "i18next";
import configData from '../../config.json';

interface GridExternalNavigationProps {
    // Pagination state
    activePage?: number;
    totalItems?: number;
    totalPages?: number;
    itemsPerPage?: number;
    
    // Event handlers
    onActivePageChange?: (page: number) => void;
    onItemsPerPageChange?: (value: number) => void;
    
    // Display options
    showPaginationInfo?: boolean;
    showItemsPerPageSelector?: boolean;
    showPagination?: boolean;
    
    // Styling
    className?: string;
}

export const GridNavigation: React.FC<GridExternalNavigationProps> = ({
    activePage = 1,
    totalItems,
    totalPages,
    itemsPerPage,
    onActivePageChange,
    onItemsPerPageChange,
    showPaginationInfo = true,
    showItemsPerPageSelector = true,
    showPagination = true,
    className = ""
}) => {
    const currentItemsPerPage = itemsPerPage ?? configData.GRID_DEFAULT_ITEMS_PER_PAGE;
    
    // Don't render if no pagination is needed
    if (!totalPages || totalPages <= 0) {
        return null;
    }

    return (
        <CRow className={`align-items-center mt-3 ${className}`}>
            {/* Pagination info on the left */}
            <CCol xs="auto">
                {showPaginationInfo && totalItems && totalItems > 0 ? (
                    <span className="text-muted" style={{ fontSize: '0.875rem', lineHeight: '1.5rem', height: '2.25rem', display: 'flex', alignItems: 'center' }}>
                        {t('global.grids.showing')} {(activePage - 1) * currentItemsPerPage + 1}-
                        {Math.min(activePage * currentItemsPerPage, totalItems)} 
                        {' '}{t('global.grids.of')} {totalItems} {t('global.grids.items')}
                    </span>
                ) : null}
            </CCol>
            
            {/* Pagination buttons in the center */}
            <CCol className="d-flex justify-content-center">
                {showPagination && totalPages > 1 && (
                    <div>
                        <CSmartPagination
                            activePage={activePage}
                            pages={totalPages}
                            onActivePageChange={(page: number, userInteraction?: boolean) => {
                                console.log('🔄 GridExternalNavigation CSmartPagination onActivePageChange:', {
                                    newPage: page,
                                    currentPage: activePage,
                                    userInteraction,
                                    totalPages,
                                    timestamp: new Date().toISOString()
                                });
                                if (onActivePageChange) {
                                    onActivePageChange(page);
                                }
                            }}
                            arrows={true}
                            doubleArrows={totalPages > 10}
                            dots={totalPages > 7}
                            limit={5}
                        />
                    </div>
                )}
            </CCol>

            {/* Items per page selector on the right */}
            <CCol xs="auto" className="d-flex justify-content-end align-items-center" style={{ gap: '0.5rem' }}>
                {showItemsPerPageSelector && (
                    <>
                        <span className="text-muted" style={{ fontSize: '0.875rem', lineHeight: '1.5rem', height: '2.25rem', display: 'flex', alignItems: 'center' }}>
                            {t('global.grids.footer.itemsperpage')}
                        </span>
                        <CFormSelect
                            id="itemsPerPageSelect"
                            value={currentItemsPerPage}
                            onChange={(e) => {
                                const newItemsPerPage = parseInt(e.target.value);
                                console.log('📦 GridExternalNavigation Items Per Page Change:', {
                                    newItemsPerPage,
                                    previousItemsPerPage: currentItemsPerPage,
                                    timestamp: new Date().toISOString()
                                });
                                if (onItemsPerPageChange) {
                                    onItemsPerPageChange(newItemsPerPage);
                                }
                            }}
                            size="sm"
                            style={{ width: '70px', minWidth: '70px' }}
                        >
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                            <option value={50}>50</option>
                            <option value={100}>100</option>
                        </CFormSelect>
                    </>
                )}
            </CCol>
        </CRow>
    );
};

export default GridNavigation;
