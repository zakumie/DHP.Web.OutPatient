import { CCard, CCardBody, CRow, CCol, CCardFooter } from "@coreui/react-pro";
import { useEffect, useState, useRef } from 'react';
import { t } from "i18next";
import { Checkbox } from "@mui/material";
import Grid from "components/grid/Grid";
import { ContactInfoModel, ImportPatientsFileModel, ImportPatientsModel } from 'services/ImportPatientsService';
import { useMultiState } from '../../hooks/useMultiState';
import ImportPatientSubRow from "views/importPatients/ImportPatientSubRow";
import PatientMatchedRecordModal from 'views/patient/PatientMatchedRecordModal';
import { PatientMatchedSourceType } from 'constants/enums';
import { PersonDedupResult } from "services/PersonService";
import moment from "moment";
import configData from '../../config.json';
import { MinusSquare, PlusSquare } from "../../helpers/TreeHelper"
import { isEmptyObject } from "jquery";

interface ImportPatientsContentProps {
    data: ImportPatientsFileModel,
    isLoading: Boolean,
    isUpload: Boolean,
    isView: Boolean,
    handleCheckSkipped: (e: any, patient: ImportPatientsModel) => void,
}

const ImportPatientsContent: React.FC<ImportPatientsContentProps> = ({ data, isLoading, isUpload, isView, handleCheckSkipped }) => {
    const initialComponentState = {
        showMatchedPatientModal: false,
        matchedPatient: [] as PersonDedupResult[],
    }

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState({ ...initialComponentState });
    const dateFormat = configData.DEFAULT_DATE_FORMAT;

    const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
    const importedUser = (data.importedUser ? data.importedUser.firstName + ' ' + data.importedUser.lastName : '');

    const handleIdRowClick = (id: string) => {
        setExpandedRowId(prev => (prev === id ? null : id));
    }

    useEffect(() => {
        setExpandedRowId(null);
    }, [data])

    const handleRowClick = (patient: ImportPatientsModel) => {
        if (isEmptyObject(patient.matchedPatients)) {
            handleIndividualChange(false, "showMatchedPatientModal");
        }
        else {
            handleMultipleChange({
                matchedPatient: patient.matchedPatients,
                showMatchedPatientModal: true
            });
        }
    }

    const haveContact = (patient: ImportPatientsModel) => patient.primaryContactFirstName || patient.primaryContactLastName || patient.relationship || patient.primaryContactPhoneType || patient.primaryContactPhoneNumber;

    const generateFirstNameRow = (patient: ImportPatientsModel) => {
        let payers = patient.payerInfos;
        if (payers === undefined) {
            return <>{patient.firstName} </>
        }

        payers = payers.filter((item: any) => !isEmptyObject(item.payerType));

        if (payers.length > 0 || haveContact(patient)) {
            return (
                <td>
                    <span
                        onClick={() => handleIdRowClick(patient.id)}
                        style={{
                            alignItems: 'center',
                            cursor: 'pointer',
                            userSelect: 'none',
                        }}
                    >
                        {expandedRowId == patient.id ? <MinusSquare /> : <PlusSquare />}
                    </span>
                    <span style={{ marginLeft: '5px' }}>
                        {patient.firstName}
                    </span>
                </td>
            )
        } else {
            return (
                <td>
                    <span>{patient.firstName}</span>
                </td>
            )
        }
    }

    const generateSubRow = (patient: ImportPatientsModel, index: number) => {
        let payers = patient.payerInfos;
        if (payers === undefined) {
            return <>{patient.firstName}</>
        }

        payers = payers.filter((item: any) => !isEmptyObject(item.payerType));

        const contact: ContactInfoModel | null =
            patient.primaryContactFirstName == null &&
                patient.primaryContactLastName == null &&
                patient.relationship == null &&
                patient.primaryContactPhoneType == null &&
                patient.primaryContactPhoneNumber == null
                ? null
                : {
                    primaryContactFirstName: patient.primaryContactFirstName,
                    primaryContactLastName: patient.primaryContactLastName,
                    relationship: patient.relationship,
                    primaryContactPhoneType: patient.primaryContactPhoneType,
                    primaryContactPhoneNumber: patient.primaryContactPhoneNumber
                };

        return (
            <>
                {
                    expandedRowId == patient.id.replace('-sub', '') && (contact || payers) &&
                    <ImportPatientSubRow
                        colSpan={columns.length}
                        contact={isLoading ? null : contact}
                        payers={isLoading ? [] : payers}
                    />
                }
            </>
        )
    }

    let columns = [
        // Patient information
        { key: 'firstName', label: 'First Name', _style: { width: '200px' } },
        { key: 'middleInitial', label: 'Middle Initial', _style: { width: '300px' } },
        { key: 'lastName', label: 'Last Name', _style: { width: '180px' } },
        { key: 'dob', label: 'DOB', _style: { width: '100px' } },
        { key: 'gender', label: 'Gender', _style: { width: '150px' } },
        { key: 'addressType', label: 'Address Type', _style: { width: '300px' } },
        { key: 'address', label: 'Address', _style: { width: '400px' } },
        { key: 'city', label: 'City', _style: { width: '200px' } },
        { key: 'state', label: 'State', _style: { width: '150px' } },
        { key: 'zip', label: 'Zip', _style: { width: '200px' } },
        { key: 'phoneType', label: 'Phone Type', _style: { width: '300px' } },
        { key: 'phoneNumber', label: 'Phone No.', _style: { width: '200px' }, sorter: false },
        // Care type
        { key: 'careType', label: 'Care Type', _style: { width: '280px' } },
        { key: 'admittedDate', label: 'Admission Date', _style: { width: '280px' } },
        { key: 'referringLocation', label: 'Referring Location', _style: { width: '280px' } }
    ];

    const uploadColumns = [
        // Show after upload
        { key: 'skipped', label: 'Skipped', _style: { width: '100px' }, filter: false, sorter: false },
    ];

    const viewColumns = [
        // Show after import and select period
        { key: 'importStatus', label: 'Action', _style: { width: '150px' }, filter: true },
        { key: 'importedBy', label: 'Imported By', _style: { width: '250px' }, filter: false, sorter: false },
    ];

    let scopedColumns = {
        // Patient information
        firstName: (patient: ImportPatientsModel, index: number) => {
            if (patient.isSubRow) { // sub row to display payer and contact
                return generateSubRow(patient, index);
            } else {
                return generateFirstNameRow(patient);
            }
        },
        middleInitial: (patient: ImportPatientsModel) => {
            if (patient.isSubRow) return <></>;
            return <td onClick={() => handleRowClick(patient)}>{patient.middleInitial}</td>
        },
        lastName: (patient: ImportPatientsModel) => {
            if (patient.isSubRow) return <></>;
            return <td onClick={() => handleRowClick(patient)}>{patient.lastName}</td>
        },
        dob: (patient: ImportPatientsModel) => {
            if (patient.isSubRow) return <></>;
            return <td onClick={() => handleRowClick(patient)}>{moment.utc(patient.dob).format(dateFormat)}</td>
        },
        gender: (patient: ImportPatientsModel) => {
            if (patient.isSubRow) return <></>;
            return <td onClick={() => handleRowClick(patient)}>{patient.gender}</td>
        },
        addressType: (patient: ImportPatientsModel) => {
            if (patient.isSubRow) return <></>;
            return <td onClick={() => handleRowClick(patient)}>{patient.addressType}</td>
        },
        address: (patient: ImportPatientsModel) => {
            if (patient.isSubRow) return <></>;
            return <td onClick={() => handleRowClick(patient)}>{patient.address}</td>
        },
        city: (patient: ImportPatientsModel) => {
            if (patient.isSubRow) return <></>;
            return <td onClick={() => handleRowClick(patient)}>{patient.city}</td>
        },
        state: (patient: ImportPatientsModel) => {
            if (patient.isSubRow) return <></>;
            return <td onClick={() => handleRowClick(patient)}>{patient.state}</td>
        },
        zip: (patient: ImportPatientsModel) => {
            if (patient.isSubRow) return <></>;
            return <td onClick={() => handleRowClick(patient)}>{patient.zip}</td>
        },
        phoneType: (patient: ImportPatientsModel) => {
            if (patient.isSubRow) return <></>;
            return <td onClick={() => handleRowClick(patient)}>{patient.phoneType}</td>
        },
        phoneNumber: (patient: ImportPatientsModel) => {
            if (patient.isSubRow) return <></>;
            return <td onClick={() => handleRowClick(patient)}>{patient.phoneNumber}</td>
        },

        // Care type
        careType: (patient: ImportPatientsModel) => {
            if (patient.isSubRow) return <></>;
            return <td onClick={() => handleRowClick(patient)}>{patient.careType}</td>
        },
        admittedDate: (patient: ImportPatientsModel) => {
            if (patient.isSubRow) return <></>;
            return <td onClick={() => handleRowClick(patient)}>{moment.utc(patient.admittedDate).format(dateFormat)}</td>
        },
        referringLocation: (patient: ImportPatientsModel) => {
            if (patient.isSubRow) return <></>;
            return <td onClick={() => handleRowClick(patient)}>{patient.referringLocation}</td>
        }
    }

    const uploadScopedColumn = {
        skipped: (patient: ImportPatientsModel) => {
            if (patient.isSubRow) {
                return <></>;
            } else if (isEmptyObject(patient.matchedPatients)) {
                return <td></td>;
            } else {
                return <td>
                    <Checkbox checked={patient.skipped} onChange={(e) => handleCheckSkipped(e, patient)} />
                </td>;
            }
        }
    }

    const viewScopedColumns = {
        importStatus: (patient: ImportPatientsModel) => {
            if (patient.isSubRow) return <></>;
            return <td>{patient.skipped ? 'Skipped' : 'Imported'}</td>
        },
        importedBy: (patient: ImportPatientsModel) => {
            if (patient.isSubRow) return <></>;
            return <td>
                {importedUser}
            </td>
        }
    }

    if (isView) {
        columns = [...columns, ...viewColumns];
        scopedColumns = { ...scopedColumns, ...viewScopedColumns };
    } else if (isUpload) {
        columns = [...columns, ...uploadColumns];
        scopedColumns = { ...scopedColumns, ...uploadScopedColumn };
    }

    const processToAddSubRow = (data: ImportPatientsModel[]) => {
        const result: ImportPatientsModel[] = [];

        if (!isEmptyObject(data)) {
            data.forEach(item => {
                result.push(item);
                if (item.id === expandedRowId) {
                    result.push({
                        ...item,
                        id: `${item.id}-sub`,
                        isSubRow: true
                    });
                }
            });
            return result;
        }
        return data;
    };

    const tableItems = processToAddSubRow(data.importPatients);

    const formattedItems = tableItems && tableItems.map((item: ImportPatientsModel) => ({
        ...item,
        importStatus: item.skipped ? 'Skipped' : 'Imported',
        _props: {
            id: item.id, className: item.matchedPatients && item.matchedPatients.length > 0 ? 'cursor-pointer color-danger' : ''
        }
    }));

    return (
        <>
            <CCard style={{}}>
                <CCardBody className="import-patients-cardbody" style={{ paddingTop: '0px' }}>
                    <Grid
                        columns={columns}
                        scopedColumns={scopedColumns}
                        sortingColumn={""}
                        sortingDirection={0}
                        items={data.importPatients == undefined ? [] : formattedItems}
                        inputClassName="sticky-header"
                        tableClassName="import-patient-table"
                        pagination={false}
                        itemsPerPage={data.importPatients == undefined ? configData.GRID_DEFAULT_ITEMS_PER_PAGE : formattedItems.length}
                    />
                </CCardBody>
                <CCardFooter>
                    <CRow>
                        {
                            isView && data.importPatients && data.importPatients.length > 0 &&
                            <CCol className="col-auto ms-auto">
                                {t('importPatients.labels.totalimported')}: {data.importPatients.filter(p => !p.skipped).length} / {t('importPatients.labels.totalskipped')}: {data.importPatients.filter(p => p.skipped).length}
                            </CCol>
                        }
                        {
                            isUpload && data.importPatients && data.importPatients.length > 0 &&
                            <CCol className="col-auto ms-auto">
                                {t('importPatients.labels.totalimport')}: {data.importPatients.length}
                            </CCol>
                        }
                    </CRow>
                </CCardFooter>
            </CCard>
            <PatientMatchedRecordModal
                type={PatientMatchedSourceType.ImportPatient}
                matchedPatients={componentState.matchedPatient}
                showModal={componentState.showMatchedPatientModal}
                setShowModal={() => handleIndividualChange(false, "showMatchedPatientModal")}
            />
        </>
    )
}

export default ImportPatientsContent;