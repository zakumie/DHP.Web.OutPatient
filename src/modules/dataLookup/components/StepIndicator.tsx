import React from 'react'
import defaultStepIcon from 'assets/images/dataLookup/defaultStepIcon.svg'
import activeStepIcon from 'assets/images/dataLookup/activeStepIcon.svg'
import visitedStepIcon from 'assets/images/dataLookup/visitedStepIcon.svg'

const renderIcon = (disabled: boolean, isVisited: boolean, isActive: boolean) => {
    let src = defaultStepIcon;
    if(isVisited) src = visitedStepIcon;
    if(isActive) src = activeStepIcon;
    if(disabled) src = defaultStepIcon;

    return <img
        role={disabled ? undefined : "button"}
        alt="step icon"
        src={src}
    />
}

type StepIndicatorProps = {
    disabled: boolean
    title: string,
    isActive: boolean,
    isVisited: boolean,
    goTo: () => void,
    style?: React.CSSProperties
}

const StepIndicator = ({
    disabled,
    title,
    isActive,
    isVisited,
    goTo,
    style
}: StepIndicatorProps) => {
    return (
        <div role={disabled ? undefined : "button"} style={{...style, opacity: disabled ? 0.5 : 1}} onClick={disabled ? undefined : goTo}>
            <div className='rounded-start rounded-end mb-1'
                style={{
                    width: "100%",
                    height: "4px",
                    backgroundColor: disabled ? "#A6B1C8" : isActive ? "#0070E4" : isVisited ? "#279500" : "#A6B1C8"
                }}
            />
            <div className='d-flex align-items-end'>
                <span className='me-1'>{renderIcon(disabled, isVisited, isActive)}</span>
                <u className='fw-bold text-nowrap'
                    style={{
                        fontSize: "14px",
                        lineHeight: "15px",
                        color: disabled ? "#6B7A99" : isActive ? "#3C4257" : isVisited ? "#697386" : "#6B7A99"
                    }}>{title}</u>
            </div>
        </div>
    )
}

export default StepIndicator
