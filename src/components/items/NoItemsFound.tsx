import { Grid } from '@mui/material';
import { useTranslation } from 'react-i18next';
import React from 'react';

interface NoItemsFoundProps {
    message?: string;
    size?: string;
}

const NoItemsFound: React.FC<NoItemsFoundProps> = ({ message, size = "70px" }) => {

    const { t } = useTranslation();
    let style = {
        with: size,
        height: size,
    };

    let displayMessage: string = message || t('global.grids.noitemslabel');
    return <Grid item xs={16} md={16} xl={16} className="pt-1 pb-1 chart-table-body" style={{ textAlign: 'center' }}>
        <div style={{ fontStyle: 'normal', fontWeight: '300', padding: '15px' }}>
            <img src={require('assets/images/dashboards/nodatafound.jpg')} alt={t('global.grids.noitemslabel')} style={style} />
            <div>{displayMessage}</div>
        </div>
    </Grid>;
};

export default NoItemsFound;