import { CFormSelect } from "@coreui/react-pro";
import { SelectOption } from "components/form/SelectControl"
import { FC } from "react";

type DashboardBasicFilterProps = {
    dropdownoptions?: SelectOption[];
    selectedvalue?: string;
    buttons: React.ReactNode;
    onfilterselected?: (s: string) => void;
}

const DashboardBasicFilter : FC<DashboardBasicFilterProps> = (props: DashboardBasicFilterProps) => {
    const FilterDropDown = () => (
        <CFormSelect
            options={props.dropdownoptions}
            value={props.selectedvalue}
            onChange={event => {
                props.onfilterselected?.(event.target.value);
            }}
            style={{ paddingTop: "5px", paddingBottom: "5px", fontSize: "10px" }}
            disabled={false}
        />
    );

    const showDropDown = (props.dropdownoptions?.length ?? 0) > 0;

    return (
        <span style={{ float: 'left', display: 'inline-flex', paddingLeft: "12px" }}>
            {props.buttons}

            &nbsp;

            {showDropDown &&
            <FilterDropDown />
            }

        </span>
    );
}

export default DashboardBasicFilter;