import { CSpinner } from "@coreui/react-pro";

interface SpinnerProps {
    topMargin?: string,
    zIndex?: number,
    className?: string
}

function Spinner({topMargin, zIndex, className = "center"}: SpinnerProps) {
    return (<div className={className} style={{ marginTop: topMargin, zIndex: zIndex}}>
                <CSpinner color="primary" variant="grow" />
                <CSpinner color="secondary" variant="grow" />
                <CSpinner color="success" variant="grow" />
                <CSpinner color="danger" variant="grow" />
                <CSpinner color="warning" variant="grow" />
                <CSpinner color="info" variant="grow" />
                <CSpinner color="light" variant="grow" />
                <CSpinner color="dark" variant="grow" />
           </div>);
}

export default Spinner;