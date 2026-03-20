import styled from 'styled-components';
import { CCol } from '@coreui/react-pro';

export const ColumnWrapper = styled((props: any) => (
    <CCol {...props} className="pt-1 pb-1" style={{ width: props.width, color: props.color, fontWeight: 'bold', flex: '0 0 auto', backgroundColor: 'white', paddingLeft: '0px' }}>
        {props.children}
    </CCol>
))(() => ({})); 