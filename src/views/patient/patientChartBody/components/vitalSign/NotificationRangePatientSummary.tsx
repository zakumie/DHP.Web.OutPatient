import { VitalRange } from '../../../../../services/PatientVitalsService';
import { useEffect, useState } from 'react';
import { t } from 'i18next';

interface NotificationRangePatientSummaryProps {
    vitalRanges: VitalRange[]
};

interface RangeInfo {
    Type: string,
    IsDefault: boolean,
    IsCustom: boolean
}

export const NotificationRangePatientSummary = ({vitalRanges}: NotificationRangePatientSummaryProps) => {
    const isAllDefault = vitalRanges.length === vitalRanges.filter(p => p.templateId === null).length;
    const [ranges,SetRanges] = useState<RangeInfo[]>([]);
    useEffect(() => {
        if (vitalRanges) {
            const rangeNames = new Set();
            const rangeInfoList = [] as RangeInfo[];
            if (vitalRanges?.length > 0) {
                for (const range of vitalRanges.filter(p => p.refType !== null).sort((a, b) => a.refType!.localeCompare(b.refType!))) {
                    const refType = range.refType;
                    if (!rangeNames.has(refType)) {
                        rangeNames.add(refType);
                        rangeInfoList.push({Type: refType!, IsDefault: (range.templateId ?? "") === "", IsCustom: range.isCustom});
                    }
                }
            }
            SetRanges(rangeInfoList);
        }
    }, [vitalRanges])

    const customImg = require(`../../../../../assets/images/patient-icons/DashboardCustomizeIcon.png`)
    const templateImg = require(`../../../../../assets/images/patient-icons/ArticleIcon.png`)

    return (
        <>
        {
            isAllDefault ? null : (
            <div className='mx-2' style={{ display: 'flex', gap: '8px'}}>
                {
                    ranges.filter(p => !p.IsDefault).map((value,index) => (
                        <div key={`chip-${index}`} className='vital-tag'>
                            <img src={value.IsCustom ? customImg : templateImg}
                                style={{ width: "12px", height: "12px", filter: 'invert(29%) sepia(76%) saturate(5245%) hue-rotate(200deg) brightness(99%) contrast(100%)' }} />
                            {`${value.Type} ${t('patient.notificationranges.range')}`}
                        </div>
                                            
                    ))  
                }            
            </div>
            )
        }
        </>
    );
}
