import { ReactNode, useEffect, useRef } from 'react'
import { t } from "i18next";
import { CCard, CCloseButton } from '@coreui/react-pro';
import InformationExchangeIconInverted from 'assets/images/dataSource/InformationExchangeIconInverted.svg';

type TOutSourceTablewMode = 'chart' | "progress-note";

const modeToClassnameMapping:Record<TOutSourceTablewMode, string> = {
    'chart': 'chart-outsource-table-mode',
    'progress-note': 'progress-note-outsource-table-mode'
}

export const InformationExchangeTableFrame = ({
    children,
    direction = 'top-left',
    mode = 'chart',
    widthPercent = 150,
    toggleOutSourceDataOpened
}:{
    children: ReactNode,
    direction: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right',
    mode?: 'chart' | "progress-note",
    widthPercent?: number,
    toggleOutSourceDataOpened: () => void
}) => {
    const frameRef = useRef<HTMLDivElement>(null);
    const width = document?.getElementById('progress-note-subjective-objective')?.offsetWidth ?? `${widthPercent}%`;
    const styleAttr = { width };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (frameRef.current && !frameRef.current.contains(event.target as Node)) {
                toggleOutSourceDataOpened()
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [frameRef]);

    return (
        <CCard
            ref={frameRef}
            className={`chart-outsource-table ${direction} ${modeToClassnameMapping[mode]}`}
            style={styleAttr}
        >
            <div className='chart-outsource-table-headline d-flex align-items-center text-white bold p-2'>
                <img
                    className='hg-icon me-2'
                    src={InformationExchangeIconInverted}
                    alt="healthGorilla-exchange"
                />
                {t('healthgorilla.titles.datatitle')}
                <CCloseButton onClick={toggleOutSourceDataOpened}/>
            </div>
            {children}
        </CCard>
    )
}
