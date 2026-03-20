import React from 'react';
import { months } from "../../constants/globalConstants"

interface MonthTableProps {
    totals: Record<string, number>;
    totalColHeaderName: string
  }
  
  const MonthTable: React.FC<MonthTableProps> = ({ totals , totalColHeaderName = 'Total' }) => {
    return (
      <table className='default-table'>
        <thead>
          <tr className='theme-blue-bg'>
            <th style={tableHeaderStyle}>Month</th>
            <th style={tableHeaderStyle}>{totalColHeaderName}</th>
          </tr>
        </thead>
        <tbody>
          {months.map((month, index) => (
            <tr key={index}>
              <td style={tableCellStyle}>{month}</td>
              <td style={tableCellStyle}>
                {totals[month] !== undefined ? totals[month] : '--'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

const tableHeaderStyle: React.CSSProperties = {
  border: '1px solid lightgray',
  padding: '0.25rem',
  textAlign: 'center',
  color: '#179ad3',
  fontWeight: 'bold',
  width: '120px'
};

const tableCellStyle: React.CSSProperties = {
  border: '1px solid lightgray',
  padding: '0.25rem',
  textAlign: 'center',
  fontWeight: 'bold'
};

export default MonthTable;
