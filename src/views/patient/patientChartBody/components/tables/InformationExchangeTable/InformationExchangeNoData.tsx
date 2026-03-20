import { t } from "i18next";

const InformationExchangeNoData = () => {
    return (
        <div className="py-5">
            <p className='py-5 my-5 h4 text-secondary text-center bold text-uppercase'>
                {t('healthgorilla.texts.nohiedata')}
            </p>
        </div>
    )
}

export default InformationExchangeNoData;
