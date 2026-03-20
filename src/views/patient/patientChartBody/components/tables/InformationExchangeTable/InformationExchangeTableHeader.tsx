import { Grid } from "@mui/material";
import { t } from "i18next";
import { CLoadingButton } from '@coreui/react-pro';

import { TableTitle } from "../TableTitle";

export type TExchangeButtonDirection = "left" | "right";

type TInformationExchangeTableHeaderProps = {
    count?: number,
    title: string,
    isLoading: boolean,
    disabled: boolean,
    onExchange: () => Promise<void>,
    buttonDirection?: TExchangeButtonDirection
}

const InformationExchangeTableHeader = ({
    count,
    title,
    isLoading,
    disabled,
    onExchange,
    buttonDirection = "left"
}:TInformationExchangeTableHeaderProps) => {

    const directionToLabelMap:Record<TExchangeButtonDirection,string> = {
        "left": t('healthgorilla.buttons.copytochartleft'),
        "right": t('healthgorilla.buttons.copytochartright')
    }

    return (
        <div className='p-2'>
            <Grid container>
                <Grid item xs={7} md={7} xl={7}>
                    <TableTitle title={title} count={count} />
                </Grid>
                <Grid item xs={5} md={5} xl={5} className="d-inline-flex flex-row-reverse">
                    <CLoadingButton
                        className="text-white bold"
                        style={{ backgroundColor: "#0f8bad" }}
                        type="button"
                        disabled={isLoading || disabled}
                        loading={isLoading}
                        onClick={onExchange}
                    >
                        {directionToLabelMap[buttonDirection]}
                    </CLoadingButton>
                </Grid>
            </Grid>
        </div>
    )
}

export default InformationExchangeTableHeader;
