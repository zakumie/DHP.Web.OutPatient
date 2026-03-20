import InformationExchangeIcon from 'assets/images/dataSource/InformationExchangeIcon.svg';
import { DATASOURCE_PCC, DATASOURCE_ALTEA, DATASOURCE_HEALTH_GORILLA, dataSourceValue } from "constants/globalConstants";

const DataSourceItemIndicator = ({dataSource}:{dataSource: string}) => {
    switch (dataSource) {
        case DATASOURCE_HEALTH_GORILLA:
            return (
                <img
                    className='data-source-item-icon me-1'
                    src={InformationExchangeIcon}
                    alt="Information Exchange"
                />
            )
        case DATASOURCE_PCC:
        case DATASOURCE_ALTEA:
        case dataSourceValue:
        default:
            return null;
    }
}

export default DataSourceItemIndicator;
