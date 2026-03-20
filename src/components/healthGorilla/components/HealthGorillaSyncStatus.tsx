import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { useUserFormatDateTime } from 'modules/format-datetime';

import InformationExchangeIcon from '../../../assets/images/dataSource/InformationExchangeIcon.svg';

const HealthGorillaSyncStatus = ({healthGorillaLastUpdatedDate}:{healthGorillaLastUpdatedDate:string}) => {
  const { t } = useTranslation();
  const formatDateTime = useUserFormatDateTime();
  const status =  healthGorillaLastUpdatedDate 
          ? `${t('healthgorilla.texts.lastretrieved')}: ${formatDateTime(healthGorillaLastUpdatedDate, { join: ' - '})}`
          : `${t('healthgorilla.texts.inprogress')}`;

  return (
    <div className='bold d-flex align-items-center mb-2'>
      <img
          className='hg-icon me-1'
          src={InformationExchangeIcon}
          alt="healthGorilla-exchange"
      />
      <div className='ms-1 text-nowrap'>
        {status}
      </div>
    </div>
  )
}

export default memo(HealthGorillaSyncStatus);
