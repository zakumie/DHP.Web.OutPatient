import { TDataLookupStep } from '../types/steps';
import StepIndicator from './StepIndicator';

type ChecklistNavigatorProps = {
    disabled: boolean;
    steps: TDataLookupStep[];
    goTo: (index: number) => void;
    currentIndex: number;
    visited: number[];
}

const HeaderNavigator = ({
    disabled,
    steps,
    goTo,
    currentIndex,
    visited
}: ChecklistNavigatorProps) => {

    return (
        <div className='border-bottom p-5' style={{ backgroundColor: "#F3F4F6"}}>
            <h4 className='mb-3'>Data Lookup Checklist</h4>
            <div className="d-flex items-center">
                {steps.map((step, index) => {
                    const isActive = index === currentIndex;
                    const isVisited = visited.includes(index);
                    return <StepIndicator
                        key={step.key}
                        disabled={disabled}
                        title={step.title}
                        isActive={isActive}
                        isVisited={isVisited}
                        goTo={() => goTo(index)}
                        style={{
                            width: `calc(100% / ${steps.length})`,
                            paddingRight: steps.length - 1 === index ? "0" : "4px"
                        }}
                    />
                })}
            </div>
        </div>
    )
}

export default HeaderNavigator
