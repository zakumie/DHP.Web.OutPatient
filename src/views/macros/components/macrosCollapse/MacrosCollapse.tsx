import { useState, ReactNode, CSSProperties } from 'react';
import { CCard, CCardBody, CCardHeader, CCollapse } from '@coreui/react-pro';
import { cilCaretTop, cilCaretBottom } from '@coreui/icons';
import CIcon from '@coreui/icons-react';

interface IMacrosCollapse {
  headline?: ReactNode,
  children?: ReactNode,
  expanded?: boolean
}

const cardStyles:CSSProperties = { marginBottom: 20 };
const collapsedStyles:CSSProperties = {
  borderBottomLeftRadius: 0,
  borderBottomRightRadius: 0,
};
const iconStyles:CSSProperties = {
  cursor: 'pointer',
  position: 'absolute',
  right: 16,
  top: 16
}
const cardBodyStyles:CSSProperties = { padding: '0 10px 10px'}

export const MacrosCollapse = ({headline, children, expanded}: IMacrosCollapse) => {
  const [visible, setExpanded] = useState<boolean>(expanded ?? false);
  return (
    <CCard style={visible ? cardStyles : {...cardStyles, ...collapsedStyles}}>
      <CCardHeader style={{ padding: 0, border: 0 }}>
        {headline}
        <CIcon
          icon={visible ? cilCaretTop : cilCaretBottom}
          onClick={() => setExpanded(!visible)}
          style={iconStyles}
        />
      </CCardHeader>
      <CCollapse visible={visible}>
        <CCardBody style={cardBodyStyles}>
          {children}
        </CCardBody>
      </CCollapse>
    </CCard>
  )
}
