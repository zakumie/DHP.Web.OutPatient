import { View, Text } from "@react-pdf/renderer";
import { useUserFormatDate } from "modules/format-datetime";
import { sharedStyles } from "views/patient/patientChartBody/components/tables/MedicationTable/sharedStyles";

interface NotesDocumentMediaction {
    dataSource: string;
    dataSourceId: number;
    dataSourceOrgId: string;
    medicationName: string;
    medicationClass: string;
    medicationClassRefId: number;
    dose: string;
    doseUom: string;
    route: string;
    frequency: string;
    directions: string;
    scheduleId: number;
    scheduleType: string;
    scheduleTemplate: string;
    status: string;
    startDate: string;
    endDate: string | null;
    prescribedBy: string;
}

export interface NotesDocumentMedicationsProps {
    title: string;
    data: NotesDocumentMediaction[];
}

export function NotesDocumentMedications({ title, data }: NotesDocumentMedicationsProps) {
    const formatDate = useUserFormatDate();

    return (
        <View style={sharedStyles.section}>
            <Text style={sharedStyles.sectionTitle}>{title}:</Text>
            {data.map((item, index) => {
                return (
                    <View key={`medication-view-${index}`} style={{ ...sharedStyles.row, ...sharedStyles.rowMarginBottom2 }}>
                        <Text style={{ ...sharedStyles.sectionItemTitle, flexGrow: 1, flexBasis: 0 }}>
                            {item.medicationName}: {item.dose}{item.doseUom} {item.route} {item.frequency}. {item.directions}
                        </Text>
                        <Text style={{ ...sharedStyles.sectionGapLeft, width: `${100 / 6}%` }}>
                            <Text style={{ ...sharedStyles.sectionItemLabel }}>Status: </Text>
                            <Text style={{ ...sharedStyles.sectionItemTitle }}>{item.status}</Text>
                        </Text>
                        <Text style={sharedStyles.sectionGapLeft}>
                            <Text style={{ ...sharedStyles.sectionItemLabel }}>Start Date: </Text>
                            <Text style={{ ...sharedStyles.sectionItemTitle }}>{item.startDate ? formatDate(item.startDate) : null}</Text>
                        </Text>
                    </View>
                );
            })}
        </View>
    );
}
