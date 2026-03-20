import clsx from 'clsx';
import styles from './PillToggle.module.scss'

const variantLookup = {
    'full-blue': styles.fullBlue
} as const;

type Pill = {
    value: string;
    selectedVariant: keyof typeof variantLookup
}

interface PillToggleProps {
    selected: number;
    setSelected: (newSelected: number) => void;
    pills: Pill[];
}

export const PillToggle = ({selected, setSelected, pills}: PillToggleProps) => {

    return (
        <div className={clsx(styles.pillToggle, 'd-flex')}>
            {
                pills.map((pill, index) => (
                    <div style={{ cursor: 'pointer', padding: '4px 8px' }} className={clsx(selected === index && variantLookup[pill.selectedVariant])} onClick={_ => setSelected(index)}>
                        {pill.value}
                    </div>
                ))
            }
        </div>
    )

}