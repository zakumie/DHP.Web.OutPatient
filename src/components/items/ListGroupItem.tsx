import { CListGroupItem } from '@coreui/react-pro';
import styled from 'styled-components';

interface ListGroupItemProps {
    title: string,
    label?: string,
    text: string,
    headerColor?: string,
    subText?: string
}

const Title = styled.small`
  color: #fff;
`

const Label = styled.small`
  color: #fff;
`

const Text = styled.p`
  margin-top: .25rem;
  color: #747474;
  margin-left:5px;
  font-size: 15px;
`
const Container = styled.div`
display: flex;
width: 100%;
padding: 5px;
justify-content: space-between;
`

const SubText = styled.span`
float:right;
margin-right:5px;  
font-size: 14px;
`

function ListGroupItem({ title, label, text,subText, headerColor = '#FF6B6B' }: ListGroupItemProps) {
    return (
        <CListGroupItem className='app-form-input'>
            <Container style={{backgroundColor: headerColor}}>
                <Title>{title}</Title>
                <Label>{label}</Label>
            </Container>
            <Text>{text}<SubText>{subText}</SubText></Text>
        </CListGroupItem>
    );
}

export default ListGroupItem;