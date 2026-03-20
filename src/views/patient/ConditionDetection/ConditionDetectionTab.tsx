import { CCol, CFormCheck } from "@coreui/react-pro"
import { SecondaryButton } from "components/buttons/SecondaryButton";
import { AppTabs, NewTabs } from "components/tabs/AppTabs";
import { sortData, SorterIcon, useFilterData, useSortData } from "modules/data/data";
import { useCallback, useEffect, useMemo, useState } from "react"
import { ConditionModal } from "./ConditionModal";
import moment from "moment";
import ConditionDetectionService, { Condition } from "services/ConditionDetectionService";
import { groupBy } from "utils/groupBy/groupBy";
import { filterGroups } from "utils/filterGroups/filterGroups";
import { useService } from "contexts/ServicesContext";
import { priorityColorMap, priorityTextMap } from "constants/conditionDetectionConstants";
import { useAiFeedback } from "modules/ai/feedback";

import { FeedbackCommentStatus, FeedbackVoteStatus } from "constants/aiConstants";
import AIFeedbackService from "services/AIFeedbackService";
import { displayPatientNoteText } from "modules/ai/displayPatientNoteText";
import { FeedbackUpvoteButton } from "modules/ai/feedback/FeedbackUpvoteButton";
import { FeedbackDownvoteButton } from "modules/ai/feedback/FeedbackDownvoteButton";
import { FeedbackCommentButton } from "modules/ai/feedback/FeedbackCommentButton";
import { FeedbackCommentInput } from "modules/ai/feedback/FeedbackCommentInput";

interface ConditionDetectionTabProps {
    patientId: string;
    setNewConditionCount: (count: number) => void
}

type ConditionDetectionSelectedState = {
    isActive: boolean;
    selected: boolean;
}

export const ConditionDetectionTab = ({patientId, setNewConditionCount}: ConditionDetectionTabProps) => {

    const [activeTab, setActiveTab] = useState(1);
    const [groupExpansionMap, setGroupExpansionMap] = useState<Record<string, boolean>>({})
    const [isSelected, setIsSelected] = useState<Record<string, ConditionDetectionSelectedState>>({})
    const [activeCondition, setActiveCondition] = useState("")
    const [visible, setVisible] = useState(false)
    const [conditions, setConditions] = useState<Condition[]>([])

    const selectedIds = useMemo(() => (
        Object.entries(isSelected)
        .filter(el => el[1].selected && (activeTab === 1 ? el[1].isActive : !el[1].isActive))
        .map(el => el[0])
    ), [isSelected, activeTab])

    const conditionDetectionService = useService(ConditionDetectionService)
    const aiFeedbackService = useService(AIFeedbackService)

    const { 
        feedbackHoverState, 
        addFeedbackHoverStateItem, 
        onMouseAction, 
        feedbackState, 
        addFeedbackStateItem, 
        onFeedbackAction, 
        addFeedbackIsSendingStateItem
    } = useAiFeedback(aiFeedbackService.SendAIFeedback)

    const tabs = useMemo(() => {
        const tabLabels = [
            "Active Conditions",
            "Archive"
        ]
        const changeActiveTab = (index: number) => {
          setActiveTab(index);
        }
        return NewTabs(tabLabels, changeActiveTab);
    }, [])

    const { sortState, handleSortStateDirectionChange } = useSortData({
        condition: 0,
        priority: 0,
        category: 0,
        source: 0,
        detectedDate: -1,
        patientNoteText: 0
    })
    
    const { filterState, handleFilterStateChange } = useFilterData<Condition>(["condition"])

    const groupedData = useMemo(() => groupBy<Condition>(conditions, "condition"), [conditions])

    useEffect(() => {
        const initialMap = Object.keys(groupedData).reduce<Record<string, boolean>>((acc, key) => {
            acc[key] = false;
            return acc;
        }, {});
        setGroupExpansionMap(initialMap)
    }, [groupedData])

    const toggleExpansionMap = (key: string) => {
        setGroupExpansionMap(prevMap => ({
            ...prevMap,
            [key]: !prevMap[key]
        }))
    }

    const fetchConditions = useCallback(async () => {
        const conditions = await conditionDetectionService.GetConditions(patientId)
        if (conditions) {
            const newSelected = conditions.reduce<Record<string, ConditionDetectionSelectedState>>((acc, con) => {
                acc[con.id] = {
                    selected: false,
                    isActive: con.isActive
                };
                return acc;
            }, {});
            setNewConditionCount(conditions.filter(c => !c.isSeen).length)
            setIsSelected(newSelected)
            setConditions(conditions)
        }
    }, [conditionDetectionService, patientId, setNewConditionCount])

    useEffect(() => {
        fetchConditions()
    }, [fetchConditions])

    useEffect(() => {
        conditions.forEach(condition => {
            addFeedbackHoverStateItem(`condition-detection-${condition.id}`)
            if (condition.feedback) {
                const comment = condition.feedback.find(f => f.feedbackText.length > 0)
                const vote = condition.feedback.find(f => (f.feedbackScore === 0 || f.feedbackScore === 1) && f.feedbackText.length === 0)
                addFeedbackStateItem(`condition-detection-${condition.id}`, comment ? FeedbackCommentStatus.SUBMITTED : FeedbackCommentStatus.UNSELECTED, vote ? vote.feedbackScore === 1 ? FeedbackVoteStatus.UPVOTE : FeedbackVoteStatus.DOWNVOTE : FeedbackVoteStatus.UNSELECTED, comment ? comment.feedbackText : "")
            } else {
                addFeedbackStateItem(`condition-detection-${condition.id}`)
            }
            addFeedbackIsSendingStateItem(`condition-detection-${condition.id}`)
        })
    }, [conditions])

    const sortedAndFilteredData = useMemo(() => {
        const filteredGroups = filterGroups({...groupedData}, el => el.condition.toLowerCase().includes(filterState.condition.toLowerCase()))
        const firstElements = Object.keys(filteredGroups)
            .map(key => filteredGroups[key].sort((a , b) => new Date(b.detectedDate).getTime() - new Date(a.detectedDate).getTime())[0])
        const sortedConditions = sortData(firstElements, sortState).map(el => el.condition)
        let groupedResult: Record<string, Condition[]> = {} 
        for (const condition of sortedConditions) {
            groupedResult = {
                ...groupedResult,
                [condition]: filteredGroups[condition]
            }
        }
        return groupedResult
    }, [groupedData, filterState, sortState])

    const modalConditions = useMemo(() => conditions.filter(el => el.condition === activeCondition), [activeCondition, conditions])

    const openModal = (newCondition: string) => {
        setActiveCondition(newCondition)
        setVisible(true)
    }

    const closeModal = () => {
        setActiveCondition("")
        setVisible(false)
    }

    const handleSelectAllToggle = () => {
        setIsSelected(prevSelected => (
            Object.fromEntries(
                Object.keys(prevSelected).map(key => [key, {
                    isActive: prevSelected[key].isActive,
                    selected: selectedIds.length !== conditions.filter(el => activeTab === 1 ? el.isActive : !el.isActive).length
                }])
            )
        ))
    }

    const onChangeSelected = (id: string) => {
        setIsSelected(prevSelected => ({
            ...prevSelected,
            [id]: {
                ...prevSelected[id],
                selected: !prevSelected[id].selected
            }
        }))
    }

    const changeActiveStatus = async () => {
        setIsSelected(prevSelected => (
            Object.fromEntries(
                Object.keys(prevSelected).map(key => [key, {
                    selected: false,
                    isActive: activeTab === 2
                }])
            )
        ))
        await conditionDetectionService.PatchMarkActiveSeen(selectedIds, activeTab === 2, activeTab === 1 ? true : null);
        await fetchConditions()
    }

    const handleMarkIsSeen = async (isSeen: boolean) => {
        setIsSelected(prevSelected => (
            Object.fromEntries(
                Object.keys(prevSelected).map(key => [key, {
                    selected: false,
                    isActive: prevSelected[key].isActive
                }])
            )
        ))
        await conditionDetectionService.PatchMarkActiveSeen(selectedIds, null, isSeen)
        await fetchConditions()
    }

    return (
        <div>
            <div className="d-flex w-100 justify-content-between" style={{ background: "white" }}>
                <AppTabs tabsClassName="condition-detection-tabs" activeValue={activeTab} tabs={tabs} labeluppercase={false}/>
                <div className="d-flex align-items-center me-2" style={{ gap: "12px" }}>
                    <SecondaryButton disabled={selectedIds.length === 0} onClick={changeActiveStatus}>
                        {activeTab === 1 ? "Move to Archive" : "Move to Active"}
                    </SecondaryButton>
                    {
                        activeTab === 1 &&
                        <>
                            <SecondaryButton onClick={() => handleMarkIsSeen(true)}>Mark as Seen</SecondaryButton>
                            <SecondaryButton onClick={() => handleMarkIsSeen(false)}>Mark as Unseen</SecondaryButton>    
                        </>
                    }
                </div>
            </div>
            <div className="d-flex w-100 fw-bold" style={{ backgroundColor: "white", borderTopLeftRadius: "4px", borderTopRightRadius: "4px", marginTop: "12px" }}>
                <CCol xs={2} className="d-flex">
                    <CCol xs={3} style={{ padding: "8px" }}>
                        <CFormCheck onClick={handleSelectAllToggle} checked={selectedIds.length === conditions.filter(el => activeTab === 1 ? el.isActive : !el.isActive).length}/>
                    </CCol>
                    <CCol xs={9} style={{ padding: "8px" }} onClick={() => handleSortStateDirectionChange("condition", true)}>
                        Conditions
                        <SorterIcon sorter={sortState.condition}/>
                    </CCol>
                </CCol>
                <CCol xs={1} style={{ padding: "8px" }} onClick={() => handleSortStateDirectionChange("priority", true)}>
                    Priority
                    <SorterIcon sorter={sortState.priority}/>
                </CCol>
                <CCol xs={1} style={{ padding: "8px" }} onClick={() => handleSortStateDirectionChange("category", true)}>
                    Category
                    <SorterIcon sorter={sortState.category}/>
                </CCol>
                <CCol xs={1} style={{ padding: "8px" }} onClick={() => handleSortStateDirectionChange("source", true)}>
                    Source
                    <SorterIcon sorter={sortState.source}/>
                </CCol>
                <CCol xs={1} style={{ padding: "8px" }} onClick={() => handleSortStateDirectionChange("detectedDate", true)}>
                    Detected
                    <SorterIcon sorter={sortState.detectedDate}/>
                </CCol>
                <CCol xs={6} style={{ padding: "8px" }} onClick={() => handleSortStateDirectionChange("patientNoteText", true)}>
                    Details
                    <SorterIcon sorter={sortState.patientNoteText}/>
                </CCol>
            </div>
            <div className="d-flex w-100" style={{ borderBottom: "1px solid #E6EAF2", background: "white" }}>
                <CCol xs={2} className="d-flex">
                    <CCol xs={3}>

                    </CCol>
                    <CCol xs={9} style={{ padding: "8px" }}>
                        <input className="macro-text-area" style={{ height: "20px", width: "100%" }} value={filterState.condition} onChange={e => handleFilterStateChange("condition", e.target.value)}/>
                    </CCol>
                </CCol>
            </div>
            {
                Object.keys(sortedAndFilteredData).map(key => {
                    const filteredOnIsActiveElements = sortedAndFilteredData[key].filter(el => activeTab === 1 ? el.isActive : !el.isActive)
                    const elementsToShow = groupExpansionMap[key] ? filteredOnIsActiveElements : filteredOnIsActiveElements.slice(0, 1)
                    return (
                        <>
                            {
                                elementsToShow.map((el, i) => (
                                    <div className="w-100" style={{ borderBottom: "1px solid #E6EAF2", backgroundColor: el.isSeen ? "#FFFFFF" : "#F9F9F9" }}>
                                        <div className="d-flex w-100">
                                            <CCol xs={2} className="d-flex">
                                                <CCol xs={3} style={{ padding:" 8px" }}>
                                                    <CFormCheck checked={isSelected[el.id].selected} onClick={() => onChangeSelected(el.id)}/>
                                                </CCol>
                                                <CCol xs={9} style={{ padding: "8px", fontWeight: el.isSeen ? undefined : "bold", color: "#0000EE", textDecoration: "underline", cursor: "pointer" }} onClick={() => openModal(el.condition)}>
                                                    {el.condition}
                                                </CCol>
                                            </CCol>
                                            <CCol xs={1} style={{ padding: "8px", fontWeight: "bold", color: priorityColorMap[el.priority as keyof typeof priorityColorMap] }}>
                                                {priorityTextMap[el.priority as keyof typeof priorityTextMap]}
                                            </CCol>
                                            <CCol xs={1} style={{ padding: "8px", fontWeight: el.isSeen ? undefined : "bold", }}>
                                                {el.category}
                                            </CCol>
                                            <CCol xs={1} style={{ padding: "8px", fontWeight: el.isSeen ? undefined : "bold" }}>
                                                {el.source}
                                            </CCol>
                                            <CCol xs={1} style={{ padding: "8px", fontWeight: el.isSeen ? undefined : "bold" }}>
                                                {moment(el.detectedDate).format("MM/DD/YYYY")}
                                            </CCol>
                                            <CCol xs={6} style={{ padding: "8px", fontWeight: el.isSeen ? undefined : "bold" }}>
                                                <span>Reason: {el.reasons}</span>
                                                <br/><br/>
                                                <span>Note: {displayPatientNoteText(el.patientNoteText, el.evidence, el.priority)}</span>
                                            </CCol>
                                        </div>
                                        {
                                            filteredOnIsActiveElements.length > 1 && i === 0 &&
                                            <div className="w-100">
                                                <CCol xs={2} className="d-flex">
                                                    <CCol xs={3}>

                                                    </CCol>
                                                    <CCol xs={9}  style={{ padding: "8px", color: "#0000EE", textDecoration: "underline", cursor: "pointer" }} onClick={() => toggleExpansionMap(key)}>
                                                        {
                                                            groupExpansionMap[key] ? <div>Hide</div> : <div>Show {filteredOnIsActiveElements.length - 1} More {filteredOnIsActiveElements.slice(1).filter(el => !el.isSeen).length === 0 ? "" : `[${filteredOnIsActiveElements.slice(1).filter(el => !el.isSeen).length} New]`}</div>
                                                        }
                                                    </CCol>
                                                </CCol>
                                            </div> 
                                        }
                                            {
                                                feedbackState[`condition-detection-${el.id}`] && feedbackHoverState[`condition-detection-${el.id}`] &&
                                                <div className="mb-2 me-2">
                                                    <div id='condition-detection-feedback' className="w-100 mt-2" style={{ display: "flex", justifyContent: "end" }}>
                                                        <span style={{ marginRight: "7px", color: "#737376" }}>Feedback</span>
                                                        <FeedbackUpvoteButton
                                                            feedbackState={feedbackState}
                                                            feedbackHoverState={feedbackHoverState}
                                                            id={`condition-detection-${el.id}`}
                                                            onMouseAction={onMouseAction}
                                                            onFeedbackAction={() => onFeedbackAction(`condition-detection-${el.id}`, "voteStatus", FeedbackVoteStatus.UPVOTE, el.chatExchangeId, el.id, null, fetchConditions)}
                                                        />
                                                        <FeedbackDownvoteButton
                                                            feedbackHoverState={feedbackHoverState}
                                                            feedbackState={feedbackState}
                                                            id={`condition-detection-${el.id}`}
                                                            onMouseAction={onMouseAction}
                                                            onFeedbackAction={onFeedbackAction}
                                                        />
                                                        <FeedbackCommentButton
                                                            feedbackHoverState={feedbackHoverState}
                                                            feedbackState={feedbackState}
                                                            id={`condition-detection-${el.id}`}
                                                            onMouseAction={onMouseAction}
                                                            onFeedbackAction={onFeedbackAction}
                                                        />
                                                    </div>
                                                    {
                                                        (feedbackState[`condition-detection-${el.id}`].commentStatus === FeedbackCommentStatus.SELECTED || (feedbackState[`condition-detection-${el.id}`].voteStatus === FeedbackVoteStatus.DOWNVOTE && feedbackState[`condition-detection-${el.id}`].commentStatus !== FeedbackCommentStatus.UNSELECTED)) &&
                                                        <FeedbackCommentInput
                                                            id={`condition-detection-${el.id}`}
                                                            feedbackState={feedbackState}
                                                            onFeedbackAction={onFeedbackAction}
                                                            chatExchangeId={el.chatExchangeId}
                                                            onCommentSubmit={() => onFeedbackAction(`condition-detection-${el.id}`, "commentStatus", FeedbackCommentStatus.SUBMITTED, el.chatExchangeId, el.id, null, fetchConditions)}
                                                        />
                                                    }
                                                </div>
                                            }
                                    </div>
                                ))
                            }
                        </>
                    )
                })
            }
            <ConditionModal visible={visible} closeModal={closeModal} condition={activeCondition} conditions={modalConditions}/>
        </div>
    )

}