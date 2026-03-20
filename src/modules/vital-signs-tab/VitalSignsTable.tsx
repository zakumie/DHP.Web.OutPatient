import { Box, Grid } from '@mui/material';
import { VitalSignsRow } from './VitalSignsRow';
import config from '../../config.json';
import { IVitalSignsTableContext, VitalSignsTableContextProvider } from './VitalSignsTableContext';
import { VitalSignsCol } from './VitalSignsCol';
import { VitalSignsTooltip } from './VitalSignsTooltip';
import moment from 'moment';

type Data = { id: string; value: number; systolicValue: number | null; diastolicValue: number | null, recordedDate: Date | string };

const defaultFormatDate = (vital: Data) => {
    return moment.utc(vital.recordedDate).local().toDate().toLocaleTimeString();
}

const isBloodPressureHidden = (vital?: Data) => {
  return !vital || !vital.systolicValue || !vital.diastolicValue;
};

const defaultIsDeletable = () => false;

interface VitalSignsTableProps<TData> extends Omit<IVitalSignsTableContext<TData>, 'formatDate'> {
  onColumnClick: (date: string) => void;
  getValueColorString: (value: number, typeRefId: number) => string;
  getWeightColorString: (vital: TData) => string;
  formatDate?: (vital: TData) => string;
}

export const VitalSignsTable = <TData extends Data,>({
  onColumnClick,
  getValueColorString,
  getWeightColorString,
  dates,
  createHandleRowClick,
  getTypeDateVitals,
  getIsSelected,
  createHandleCellClick,
  accessor,
  getColorString,
  getFontWeight,
  getWithTooltip,
  getIsDeletable,
  onDelete,
  formatDate = defaultFormatDate,
}: VitalSignsTableProps<TData>) => {
  const value: IVitalSignsTableContext<TData> = {
    dates,
    createHandleRowClick,
    getTypeDateVitals,
    getIsSelected,
    createHandleCellClick,
    accessor,
    getColorString,
    getFontWeight,
    getWithTooltip,
    getIsDeletable,
    onDelete,
    formatDate,
  };

  return (
    <VitalSignsTableContextProvider
      value={value}
    >
      <Box overflow="hidden">
        <Grid container bgcolor="#D0DDEA">
          <Grid item xs={3} p={1}>
            Vital
          </Grid>
          {
            dates.map((date) => (
              <Grid
                key={date}
                item
                xs
                px={0.25}
                py={1}
                borderLeft={2}
                borderColor="#D0DDEA"
                textAlign="center"
                onClick={() => onColumnClick(date)}
              >
                {date}
              </Grid>
            ))
          }
        </Grid>
        <VitalSignsRow
          name="Blood Pressure"
          unit="mmHg"
          type={config.VITALS.BLOOD_PRESSURE}
        >
          <VitalSignsCol>
            <VitalSignsTooltip
              getIsHidden={isBloodPressureHidden}
              title={(vital) => (
                <>
                  <div style={{ color: getValueColorString(vital.systolicValue!, config.VITALS.SYSTOLIC) }}>
                    {vital.systolicValue}
                  </div> /
                  <div style={{ color: getValueColorString(vital.diastolicValue!, config.VITALS.DIASTOLIC) }}>
                    {vital.diastolicValue}
                  </div>

                </>
              )}
            >
              {(head) => {
                const systolicColor = getValueColorString(head.systolicValue!, config.VITALS.SYSTOLIC);
                const diastolicColor = getValueColorString(head.diastolicValue!, config.VITALS.DIASTOLIC);

                return (
                  <>
                    <span style={{ color: systolicColor, fontWeight: getFontWeight?.(systolicColor) }}>
                      {head.systolicValue}
                    </span> /
                    <span style={{ color: diastolicColor, fontWeight: getFontWeight?.(diastolicColor) }}>
                      {head.diastolicValue}
                    </span>
                  </>
                );
              }}
            </VitalSignsTooltip>
          </VitalSignsCol>
        </VitalSignsRow>
        <VitalSignsRow
          name="Blood Sugar"
          unit="mg/dL"
          type={config.VITALS.BLOOD_SUGAR}
        />
        <VitalSignsRow
          name="Heart Rate"
          unit="bpm"
          type={config.VITALS.HEART_RATE}
        />
        <VitalSignsRow
          name="Respiratory"
          unit="bpm"
          type={config.VITALS.RESPIRATORY}
        />
        <VitalSignsRow
          name="Temperature"
          unit="°F"
          type={config.VITALS.TEMPERATURE}
        />
        <VitalSignsRow
          name="O2 Saturation"
          unit="%"
          type={config.VITALS.OXYGEN_SATURATION}
        />
        <VitalSignsRow
          name="Height"
          unit="in."
          type={config.VITALS.HEIGHT}
        />
        <VitalSignsRow
          name="Weight"
          unit="lbs."
          type={config.VITALS.WEIGHT}
        >
          <VitalSignsCol>
            <VitalSignsTooltip
              getColorString={getWeightColorString}
            />
          </VitalSignsCol>
        </VitalSignsRow>
        <VitalSignsRow
          name="BMI"
          type={config.VITALS.BMI}
        >
          <VitalSignsCol>
            <VitalSignsTooltip
              // accessor={(vital, date) => {
              //   const weight = vital.value;
              //   const height = getTypeDateVitals(config.VITALS.HEIGHT, date)?.[0].value;
              //   if (!weight || !height) {
              //     return null;
              //   }
              //   return Number((703 * (weight / (Math.pow(height, 2)))).toFixed(2));
              // }}
              getColorString={getWeightColorString}
              getIsDeletable={defaultIsDeletable}
            />
          </VitalSignsCol>
        </VitalSignsRow>
        <VitalSignsRow
          name="Pain Level"
          unit="(0-10)"
          type={config.VITALS.PAIN_LEVEL}
        />
      </Box>
    </VitalSignsTableContextProvider>
  );
};