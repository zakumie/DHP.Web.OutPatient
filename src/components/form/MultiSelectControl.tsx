import { CFormLabel, CFormFloating, CMultiSelect } from "@coreui/react-pro";
import { CMultiSelectProps } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";

interface MultiSelectControlProps extends CMultiSelectProps {
  label: string;
  floatingClassName?: string;
  selectionType?: 'counter' | 'tags'
  style?: React.CSSProperties;
}

function MultiSelectControl({
  label,
  floatingClassName,
  selectionType,
  style,
  ...multiSelectProps
}: MultiSelectControlProps) {
  return (
    <CFormFloating className={`multi-select-floating ${floatingClassName}`} style={style}>
      <CMultiSelect
        {...multiSelectProps}
        key={JSON.stringify(multiSelectProps.options)}
        className={`app-form-input ${multiSelectProps.className}`}
        id="multi-option-custom"
        selectionType={selectionType ?? 'counter'}
      />
      <CFormLabel htmlFor="multi-option-custom">{label}</CFormLabel>
    </CFormFloating>
  );
}

export default MultiSelectControl;