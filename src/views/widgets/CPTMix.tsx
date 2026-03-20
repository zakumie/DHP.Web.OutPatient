import { CCard, CCardBody, CCol, CRow } from '@coreui/react-pro';
import React, { useEffect, useMemo, useState } from 'react';
import { CardHeader } from './WidgetStyledComponents';
import { KeyValuePair } from '../../services/AdministrationService';
import styled from 'styled-components';
import { Tooltip } from '@mui/material';
import { t } from 'i18next';
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import MultiSelect from 'components/multiSelect/MultiSelect';

const CPTMixCard = styled.div`
    border-radius: 5px;
    background-color: #F5F6F7;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 6.5px 13px;
    margin: 5px;
    width: 155px;
    height: 50px;

    &.selected {
        background-color: #DDF6FF;
        color: #2890B8
    }

`;

const CPTMix: React.FC<{ data: KeyValuePair[] }> = ({ data }) => {

    const parsedHeaderLabels = useMemo(() => {
        let aggregated = data.reduce((acc, kvp) => {
        acc[kvp.key] = (acc[kvp.key] || 0) + parseInt(kvp.value);
        return acc;
        }, {} as Record<string, number>);

        // sorting items reverse numberic-alphabetical. so, [9, 8, 7,..., Z, X, Y, ..., A]. 
        const sortedKeys = Object.keys(aggregated).sort((a, b) => b.localeCompare(a));
        const firstNumberIndex = sortedKeys.findIndex(key => /^\d/.test(key));
        const keys = [...sortedKeys.slice(firstNumberIndex), ...sortedKeys.slice(0, firstNumberIndex), ];

        const total = Object.values(aggregated).reduce((sum, v) => sum + v, 0);
        let percentages = Object.fromEntries(
        Object.entries(aggregated).map(([key, val]) => [key, val / total * 100])
        );

        const parsedHeaderLabels = keys.map(headerLabel => ({
            labelText: headerLabel,
            labelCount: aggregated[headerLabel],
            labelPercentage: percentages[headerLabel]
        }));

        return parsedHeaderLabels;
      }, [data]);


    const [selectedCPTCode, setSelectedCPTCode] = useState("")

    useEffect(() => {
        if (selectedCPTCode.length > 0) {
            if (selectedCPTCode !== "Other") {
                const matchingItem = data.find((item) => item.key === selectedCPTCode)
                if (!matchingItem) {
                    setSelectedCPTCode("")
                }
            }
        }
    }, [selectedCPTCode]);

    const [selectedCPTCodes, setSelectedCPTCodes] = useState<string[]>([]);
    const [codeOptions, setCodeOptions] = useState<Option[]>([]);

    useEffect(() => {
        setCodeOptions(parsedHeaderLabels.map(label => ({
            label: label.labelText,
            text: label.labelText,
            value: label.labelText,
        })));
    }, [parsedHeaderLabels, data]);

    return (
        <CCard className="d-flex flex-col" style={{ margin: '5px', padding: '0' }}>        
            <CCardBody>
                <CRow>
                    <CCol>
                        <CardHeader>{t('rvudashboard.cptmix')}</CardHeader>
                    </CCol>
                </CRow>
                {codeOptions.length > 0 &&
                <CRow>
                    <CCol md={6} lg={4} style={{ marginBottom: '10px' }}>
                        <div 
                            data-test-id="rvu-cptcodes-filter-dropdown"
                            className="mb-3 multiselect-form-container"
                            >
                            <MultiSelect 
                                key={codeOptions.length}
                                autoFocusSearch
                                className="app-from-input roles-multi-select" 
                                onChange={(selected: Option[]) => {
                                    const selectedLabels = selected.map(item => item.label!);
                                    setSelectedCPTCodes(selectedLabels);
                                }} 
                                id="cptcodesFilter" 
                                selectionType={codeOptions.filter(p => p.selected).length > 3 ? 'counter' : 'tags'}
                                placeholder={t('rvudashboard.cptcodes')} 
                                options={codeOptions} 
                                sortOrder='none'
                            />
                        </div>
                    </CCol>
                </CRow>
                }
                <div style={{ backgroundColor: '#FFF', marginTop: '5px' }}>
                    <div className='d-flex flex-row flex-wrap'>
                        {parsedHeaderLabels.filter(x => selectedCPTCodes.length === 0 || selectedCPTCodes.includes(x.labelText)).map(({labelCount, labelText}, index) => (
                            <div
                                onMouseOver={() => {
                                    if (labelCount > 0) {
                                        setSelectedCPTCode(labelText)}
                                    }
                                }
                                onMouseOut={() => setSelectedCPTCode("")}
                            >
                                <CPTMixCard key={index} className={labelText === selectedCPTCode ? "selected" : ""}>
                                    {labelText}
                                    <br/>
                                    <b>{labelCount}</b>
                                </CPTMixCard>
                            </div>
                        ))}
                    </div>
                </div>
            </CCardBody>
            <div className="d-flex flex-row w-100 px-5 py-3">
                {
                    parsedHeaderLabels.filter(headerLabel => headerLabel.labelCount > 0).map(({labelCount, labelPercentage, labelText}, index, arr) => (
                        <Tooltip 
                            arrow 
                            placement="top" 
                            title={`${labelText} ${labelCount} ${labelPercentage.toFixed(2)}%`}
                            onMouseOver={() => setSelectedCPTCode(labelText)}
                            onMouseOut={() => setSelectedCPTCode("")}
                            style={{ display: labelText === selectedCPTCode ? "block" : "none" }}
                            open={labelText === selectedCPTCode}
                            defaultValue={undefined}
                        >
                            <div 
                                style={{ 
                                    width: `${labelPercentage}%`, 
                                    borderRight: index !== arr.length - 1 ? "1px solid white" : "", 
                                    borderTopLeftRadius: index === 0 ? "5px" : 0, 
                                    borderBottomLeftRadius: index === 0 ? "5px" : 0,
                                    borderTopRightRadius: index === arr.length - 1 ? "5px" : 0,
                                    borderBottomRightRadius: index === arr.length - 1 ? "5px" : 0,
                                    minHeight: "20px",
                                    backgroundColor: labelText === selectedCPTCode ? "#2890B8" : "#4FC0E8" 
                                }}
                            ></div>
                        </Tooltip>
                    ))
                }
            </div>
        </CCard>
    );
};

export default CPTMix;
