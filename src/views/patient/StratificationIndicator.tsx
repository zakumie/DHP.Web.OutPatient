import { StratificationBullet, getStratificationColor } from 'helpers/PatientListHelper';
import React from 'react';
import { PatientStratificationModel } from 'services/AdmissionService';
import configData from '../../config.json';
import moment from 'moment';
import { NotificationStatus } from 'constants/enums';
import { t } from 'i18next';
import { useCurrentUser } from 'modules/current-user';
import OverflowToolTip from 'components/tooltip/OverflowTooltip';

interface StratificationIndicatorProps {
    stratification?: PatientStratificationModel;
    loaded?: boolean,
}

// React function component
const StratificationIndicator: React.FC<StratificationIndicatorProps> = (props) => {
    const { stratification, loaded } = props;
    const dateFormat = configData.DEFAULT_DATE_FORMAT;
    const user = useCurrentUser();

    return <>
        {
            loaded ? <>
                {
                    (stratification) ? <OverflowToolTip
                        title={
                            <React.Fragment>
                                <div style={{ maxWidth: '400px' }}>{stratification?.comments ?? ""}</div>
                                <hr />
                                <div>
                                    <div>{t('stratification.generatedon')}: {moment.utc(stratification.createdDate).format(dateFormat)}</div>
                                    <div>{t('stratification.status')}: {stratification.statusRefId === NotificationStatus.Closed ? t('stratification.unsigned') : stratification.status}</div>
                                    {
                                        user?.orgid === stratification.providerOrgId && stratification.appointmentDate && 
                                        <div>{t('stratification.dos')}: {moment.utc(stratification.appointmentDate).format(dateFormat)}</div>
                                    }
                                    {
                                        user?.orgid === stratification.providerOrgId && stratification.firstName && stratification.lastName &&
                                        <div>{t('stratification.provider')} : {`${stratification.lastName}, ${stratification.firstName}`}</div>
                                    }                                    
                                </div>
                            </React.Fragment>}
                        placement="bottom"
                        arrow
                    >
                        <StratificationBullet style={{ backgroundColor: getStratificationColor(stratification?.severity) }} />
                    </OverflowToolTip> : <>
                    <StratificationBullet style={{ backgroundColor: getStratificationColor(undefined) }} />
                    </>
                }
            </>
                : <>{t('global.grids.loading')}</>
        }
    </>
};

export default StratificationIndicator;
