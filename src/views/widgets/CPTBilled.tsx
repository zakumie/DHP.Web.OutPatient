import { CCard, CCardBody, CCol, CRow } from '@coreui/react-pro';
import React from 'react';
import { CardHeader } from './WidgetStyledComponents';
import { KeyValuePair } from '../../services/AdministrationService';

const HeaderRow: React.FC = () => (
    <>
        <tr>
            <th colSpan={3} className="text-center table-border bold">E/M Codes</th>
            <th colSpan={9} className="text-center table-border bold">Initial Visits</th>
            <th colSpan={8} className="text-center table-border bold">Other CPT</th>
        </tr>
    </>
);

export const headerLabels = [
    "99310",
    "99309",
    "99308",
    "99307",
    "99306",
    "99305",
    "99304",
    "99316",
    "99315",
    "99497",
    "99498",
    "99407",
    "99406",
    "99358",
    "G0317",
    "G3003",
    "Other",
  ];

const SubHeaderRow: React.FC = () => (
    <tr className="theme-blue-bg">
      {headerLabels.map((label, index) => (
        <th key={index} className="text-center table-border bold">
          {label}
        </th>
      ))}
    </tr>
);

const DataRow: React.FC<{ data: KeyValuePair[] }> = ({ data }) => {
    const otherCategoryKeys = data
      .filter((item) => !headerLabels.includes(item.key))
      .map((item) => item.key);
  
    const otherCategoryCount = otherCategoryKeys.reduce((acc, key) => {
      const matchingItem = data.find((item) => item.key === key);
      return acc + (matchingItem ? parseInt(matchingItem.value) : 0);
    }, 0);
  
    return (
      <tr>
        {headerLabels.map((value, index) => (
          <td key={index} className="text-center table-border bold">
            {value === "Other" ? otherCategoryCount : data.filter((p) => p.key === value).length > 0 ? data.filter((p) => p.key === value)[0].value : 0}
          </td>
        ))}
      </tr>
    );
  };
const CPTBilled: React.FC<{ data: KeyValuePair[] }> = ({ data }) => {

    return (
        <CCard className="d-flex flex-row" style={{ margin: '5px', padding: '0', backgroundColor: '#f5f6f7' }}>
        
                    <CCardBody>
                        <CRow>
                            <CCol>
                                <span style={{float:'left'}}><CardHeader>Total CPT Billed</CardHeader></span>                                
                            </CCol>
                        </CRow>                    
                        <div style={{ backgroundColor: '#FFF', marginTop: '5px' }}>
                            <table className="default-table table-border text-center large-padding">
                                <tbody>
                                    <HeaderRow />
                                    <SubHeaderRow />
                                    <DataRow data={data} />
                                </tbody>
                            </table>
                        </div>
                    </CCardBody>
        </CCard>
    );
};

export default CPTBilled;
