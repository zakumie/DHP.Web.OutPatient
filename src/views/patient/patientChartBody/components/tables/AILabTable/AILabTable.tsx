import { memo, useEffect } from 'react';
import { useAILabs } from 'hooks/useAILabs';
import AILabTableHeader from './AILabTableHeader';
import AILabRows from './AILabRows';
import { BaseTableProps } from '../Tables.type';

const AILabTable = ({patientId, healthGorillaId}:BaseTableProps) => {
    const { panelTypes, labResults, selectedPanelTypes, onSetSelectedPanelTypes, loading } = useAILabs(patientId);

    useEffect(() => {
        if(!panelTypes || !panelTypes.length) return;

        // select the first panel
        onSetSelectedPanelTypes([panelTypes[0]]);
    },[panelTypes, onSetSelectedPanelTypes]);

    return (
        <div id="patient-chart-labs-table" className="chartTable">
            <AILabTableHeader
                loading={loading}
                panelTypes={panelTypes}
                healthGorillaId={healthGorillaId}
                selectedPanelType={selectedPanelTypes[0]}
                setSelectedPanelTypes={onSetSelectedPanelTypes}
                toggleOutSourceDataOpened={() => {}}
            />
            <AILabRows labResults={labResults} />
        </div>
    )
}

export default memo(AILabTable);
