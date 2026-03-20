import React from 'react';
import { CModal, CModalBody, CRow, CCol } from "@coreui/react-pro";
import { ModalHeader } from "./ModalHeader";
import moment from "moment";

export interface PriorNoteItem {
    dos: Date;
    value: string;
    encounterId: string;
}

interface PriorNotesModalProps {
    visible: boolean;
    onClose: () => void;
    title: string;
    items: PriorNoteItem[];
    selectedInput: string;
    onSelect: (value: string, encounterId: string) => void;
    typeColumnHeader: string;
    dateFormat?: string;
}

export const PriorHistoryModal: React.FC<PriorNotesModalProps> = ({
    visible,
    onClose,
    title,
    items,
    selectedInput,
    onSelect,
    typeColumnHeader,
    dateFormat = "MM/DD/YYYY"
}) => {
    return (
        <CModal 
            id="prior-notes-modal" 
            size="lg" 
            alignment="center" 
            backdrop="static" 
            visible={visible} 
            onClose={onClose}
        >
            <ModalHeader titleCode={title} headerColor="#051923" />
            <CModalBody>
                <CRow className="past-note-history-modal-header mx-3 fw-bold">
                    <CCol xs={2}>
                        Date
                    </CCol>
                    <CCol xs={8}>
                        {typeColumnHeader}
                    </CCol>
                    <CCol xs={2}>
                        Actions
                    </CCol>
                </CRow>
                {items.map((item, index) => (
                    <CRow className="past-note-history-modal-row histories-row mx-3" key={`prior-note-${index}`}>
                        <CCol xs={2}>
                            {moment(item.dos).format(dateFormat)}
                        </CCol>
                        <CCol xs={8}>
                            {item.value}
                        </CCol>
                        <CCol xs={2}>
                            {item.value === selectedInput ? 
                                <div className="fw-bold past-note-add-button disabled">
                                    Selected
                                </div> :
                                <div 
                                    className="fw-bold past-note-add-button" 
                                    onClick={() => onSelect(item.value, item.encounterId)}
                                >
                                    Add
                                </div>
                            }
                        </CCol>
                    </CRow>
                ))}
                {items.length === 0 && (
                    <CRow className="text-center p-3">
                        <CCol>No prior records found</CCol>
                    </CRow>
                )}
            </CModalBody>
        </CModal>
    );
};

