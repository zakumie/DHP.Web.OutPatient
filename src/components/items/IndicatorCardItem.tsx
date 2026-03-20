import { CSpinner } from "@coreui/react-pro"
import styled from "styled-components"

export type Indicator = {
    text: string,
    value?: Number,
    isPercentage?: boolean, 
    showSign?: boolean
}

interface IndicatorCardItemProps {
    mainValue: Indicator,
    subValues?: Indicator[],
    borderColor?: 'red' | 'yellow' | 'green' | 'default' | string,
    backgroundColor?: 'red' | 'yellow' | 'green' | 'default' | string,
    onClick?: React.MouseEventHandler<HTMLDivElement> | undefined,
    isLoading?: boolean
}

const IndicatorMainCard = styled.div`
    min-width: 125px;
    width: calc(100% / 6 - 20px);
    height: 150px;
    background-color: #FFFFFF;
    margin: 10px;
    border-radius: 20px;
    display: inline-block;
    filter : drop-shadow(0px 4px 4px rgba(0, 0, 0, 0.25));
`

const IndicatorMainValueCardText = styled.span`
    font-size: 12px;
    line-height: 14px;
    text-align: center;
    font-weight: 700;
    display: inline-block;
    height: 28px;
    width: 120px;
    margin-top: 8px;
`

const IndicatorMainValueCardValue = styled.span`
    font-size: 32px;
    font-weight: bold;
    text-align: center;
    width: 120px;
    display: inline-block;
`

const IndicatorSubValue = styled.td`
    line-height: 12px;
    font-weight: bold;
    display: inline-block;
    color: #000000;
`


const IndicatorCardItem: React.FC<IndicatorCardItemProps> = ({mainValue,subValues,onClick,isLoading,borderColor = '#000000',backgroundColor = 'default'}) => {
    const getColor = (color: string) : string => {
        switch(color) {
            case 'red' : return '#FF6B6B';
            case 'yellow': return '#FECB58';
            case 'green': return '#33D9B3';
            case 'default': return '#FFFFFF';
            default: return color;
        }
    }

    const formatValue = (indicator: Indicator): string => {
        return `${(indicator.showSign && indicator.value) ? ((indicator.value > 0) ? '+' : '') : ''}${indicator.value??'--'}${(indicator.isPercentage && indicator.value) ? '%' : ''}`;
     }

    return (<IndicatorMainCard>
    <div className={`indicator-main-value ${onClick!== undefined ? 'clickable' : ''}`} onClick={onClick} style={{ color: `${(backgroundColor !== 'default' ? '#FFFFFF' : '#000000')}` , backgroundColor: `${getColor(backgroundColor)}`, border: `3px solid ${getColor(borderColor)}`}}>
        <IndicatorMainValueCardText>{mainValue.text}</IndicatorMainValueCardText><br />
        <IndicatorMainValueCardValue>{isLoading ? <CSpinner  size="sm" color="light" variant="grow" /> : formatValue(mainValue)}</IndicatorMainValueCardValue>
    </div>
    {
        (subValues) ? <table cellPadding={5} cellSpacing={0} {...{align: 'center'}} style={{marginTop: `${(subValues.length === 1) ? '15px' : '3px'}`}}>
            <tbody>
            {
                subValues.map((value: Indicator,index: number) => {
                    return <tr key={`indicator-tr-${index}`}>
                    <IndicatorSubValue style={{fontSize: '14px' }}>{isLoading ? <CSpinner  size="sm" color="light" variant="grow" /> : formatValue(value)}</IndicatorSubValue>
                    <IndicatorSubValue style={{fontSize: '12px' }}>{value.text}</IndicatorSubValue>
                </tr>
                })
            }    
            </tbody>    
    </table> : null
    }
    
</IndicatorMainCard>)
}

export default IndicatorCardItem;