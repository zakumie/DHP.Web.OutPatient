import { CFormSelect } from "@coreui/react-pro"
import { CFormSelectProps } from "@coreui/react-pro/dist/components/form/CFormSelect"

interface SelectDropdownProps extends CFormSelectProps {};

export const SelectDropdown = ({...props}: SelectDropdownProps) => {

    const { className, ...rest } = props;

    return (
        <CFormSelect className={`select-dropdown${className ? ` ${className}` : ""}`} {...rest}/>
    )


}
