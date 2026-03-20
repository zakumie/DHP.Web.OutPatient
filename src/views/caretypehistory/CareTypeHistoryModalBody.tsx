import { CareTypeHistoryItem } from "services/AdmissionService"
import { CareTypeHistoryModalRow } from "./CareTypeHistoryModalRow"

interface CareTypeHistoryIndicatorProps {
    careTypeHistoryItemList: CareTypeHistoryItem[]
    resetToPreview: () => void
}

export const CareTypeHistoryModalBody = ({ careTypeHistoryItemList, resetToPreview }: CareTypeHistoryIndicatorProps) => {

    return (
        <div>
            {
                careTypeHistoryItemList.map((careTypeHistoryItem, i) => {
                    const previousCareTypeHistoryItem = i === careTypeHistoryItemList.length - 1 ? null : careTypeHistoryItemList[i + 1]
                    const nextCareTypeHistoryItem = i === 0 ? null : careTypeHistoryItemList[i - 1]
                    return (
                        <div className={`step${careTypeHistoryItem.effectiveToDate ? "" : " completed"}`} key={careTypeHistoryItem.id}>
                            <div className="v-stepper">
                                <div className="circle"></div>
                            </div>
                            <CareTypeHistoryModalRow 
                                careTypeHistoryItem={careTypeHistoryItem} 
                                key={careTypeHistoryItem.id}
                                resetToPreview={resetToPreview}
                                previousCareTypeHistoryItem={previousCareTypeHistoryItem}
                                nextCareTypeHistoryItem={nextCareTypeHistoryItem}
                                careTypeHistoryItemList={careTypeHistoryItemList}
                            />
                        </div>
                    )
                })
            }
        </div>
    )

}