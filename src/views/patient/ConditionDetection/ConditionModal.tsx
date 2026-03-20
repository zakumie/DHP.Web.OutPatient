import { CCol, CModal, CModalBody } from "@coreui/react-pro"
import { Pagination } from "@mui/material";
import { ModalHeader } from "components/modals/ModalHeader";
import { FeedbackCommentStatus, FeedbackVoteStatus } from "constants/aiConstants";
import { MODAL_PAGINATION_COUNT, priorityColorMap, priorityTextMap } from "constants/conditionDetectionConstants";
import { useService } from "contexts/ServicesContext";
import { useAiFeedback } from "modules/ai/feedback";
import { sortData, SorterIcon, useFilterData, useSortData } from "modules/data/data";
import moment from "moment";
import { useEffect, useMemo, useState } from "react";
import AIFeedbackService from "services/AIFeedbackService";
import { Condition } from "services/ConditionDetectionService";
import { displayPatientNoteText } from "modules/ai/displayPatientNoteText";
import { FeedbackUpvoteButton } from "modules/ai/feedback/FeedbackUpvoteButton";
import { FeedbackDownvoteButton } from "modules/ai/feedback/FeedbackDownvoteButton";
import { FeedbackCommentButton } from "modules/ai/feedback/FeedbackCommentButton";
import { FeedbackCommentInput } from "modules/ai/feedback/FeedbackCommentInput";

interface ConditionModalProps {
    visible: boolean;
    closeModal: () => void;
    condition: string;
    conditions: Condition[];
}

export const ConditionModal = ({ visible, closeModal, condition, conditions }: ConditionModalProps) => {

    const [page, setPage] = useState(1)
    const aiFeedbackService = useService(AIFeedbackService)

    const { sortState, handleSortStateDirectionChange } = useSortData({
        condition: 0,
        priority: 0,
        category: 0,
        source: 0,
        detectedDate: -1,
        patientNoteText: 0
    })

    const { 
        feedbackHoverState, 
        addFeedbackHoverStateItem, 
        onMouseAction, 
        feedbackState, 
        addFeedbackStateItem, 
        onFeedbackAction, 
        resetFeedbackAction,
        addFeedbackIsSendingStateItem
    } = useAiFeedback(aiFeedbackService.SendAIFeedback)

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

    const { filterState, handleFilterStateChange } = useFilterData<Condition>(["source", "patientNoteText"])

    const filteredSortedData = useMemo(() => {
        const filteredConditions = [...conditions].filter(condition => condition.source.toLowerCase().includes(filterState.source.toLowerCase()) && condition.patientNoteText.toLowerCase().includes(filterState.patientNoteText.toLowerCase()))
        const sortedConditions = sortData(filteredConditions, sortState)
        return sortedConditions
    }, [conditions, sortState, filterState])

    useEffect(() => {
        setPage(1)
    }, [filteredSortedData])

    const paginatedPrompts = useMemo(() => {
        return filteredSortedData.slice((page - 1) * MODAL_PAGINATION_COUNT, page * MODAL_PAGINATION_COUNT)
    }, [filteredSortedData, page])

    return (
        <CModal
            className="show d-block"
            alignment="center"
            backdrop="static"
            keyboard={false}
            portal
            size="xl"
            visible={visible}
            onClose={closeModal}
        >
            <ModalHeader titleCode={condition}/>
            <CModalBody>
                <div className="d-flex w-100 fw-bold" style={{ backgroundColor: "#F1F3F9", borderTopLeftRadius: "4px", borderTopRightRadius: "4px", marginTop: "12px" }}>
                    <CCol xs={2} style={{ padding: "8px" }} onClick={() => handleSortStateDirectionChange("condition", true)}>
                        Conditions
                        <SorterIcon sorter={sortState.condition}/>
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
                <div className="d-flex w-100" style={{ borderBottom: "1px solid #E6EAF2" }}>
                    <CCol xs={{ offset: 4, span: 1 }} style={{ padding: "8px" }}>
                        <input className="macro-text-area" style={{ height: "20px", width: "100%" }} value={filterState.source} onChange={e => handleFilterStateChange("source", e.target.value)}/>
                    </CCol>
                    <CCol xs={{ offset: 1, span: 6 }} style={{ padding: "8px" }}>
                        <input className="macro-text-area" style={{ height: "20px", width: "100%" }} value={filterState.patientNoteText} onChange={e => handleFilterStateChange("patientNoteText", e.target.value)}/>
                    </CCol>
                </div>
                {
                    paginatedPrompts.map(condition => (
                        <div className="w-100" style={{ borderBottom: "1px solid #E6EAF2", backgroundColor: condition.isSeen ? "#FFFFFF" : "#F9F9F9" }}>
                            <div className="d-flex w-100">
                                <CCol xs={2} style={{ padding: "8px", fontWeight: condition.isSeen ? undefined : "bold" }}>
                                    {condition.condition}
                                </CCol>
                                <CCol xs={1} style={{ padding: "8px", fontWeight: "bold", color: priorityColorMap[condition.priority as keyof typeof priorityColorMap] }}>
                                    {priorityTextMap[condition.priority as keyof typeof priorityTextMap]}
                                </CCol>
                                <CCol xs={1} style={{ padding: "8px", fontWeight: condition.isSeen ? undefined : "bold" }}>
                                    {condition.category}
                                </CCol>
                                <CCol xs={1} style={{ padding: "8px", fontWeight: condition.isSeen ? undefined : "bold" }}>
                                    {condition.source}
                                </CCol>
                                <CCol xs={1} style={{ padding: "8px", fontWeight: condition.isSeen ? undefined : "bold" }}>
                                    {moment(condition.detectedDate).format("MM/DD/YYYY")}
                                </CCol>
                                <CCol xs={6} style={{ padding: "8px", fontWeight: condition.isSeen ? undefined : "bold" }}>
                                    <span>Reason: {condition.reasons}</span>
                                    <br/><br/>
                                    <span>Note: {displayPatientNoteText(condition.patientNoteText, condition.evidence, condition.priority)}</span>
                                </CCol>
                            </div>
                            {
                                feedbackState[`condition-detection-${condition.id}`] && feedbackHoverState[`condition-detection-${condition.id}`] &&
                                <div className="mb-2">
                                    <div id='condition-detection-feedback' className="w-100 mt-2" style={{ display: "flex", justifyContent: "end" }}>
                                        <span style={{ marginRight: "7px", color: "#737376" }}>Feedback</span>
                                        <FeedbackUpvoteButton
                                            feedbackState={feedbackState}
                                            feedbackHoverState={feedbackHoverState}
                                            id={`condition-detection-${condition.id}`}
                                            onMouseAction={onMouseAction}
                                            onFeedbackAction={() => onFeedbackAction(`condition-detection-${condition.id}`, "voteStatus", FeedbackVoteStatus.UPVOTE, condition.chatExchangeId, condition.id)}
                                        />
                                        <FeedbackDownvoteButton
                                            feedbackState={feedbackState}
                                            feedbackHoverState={feedbackHoverState}
                                            id={`condition-detection-${condition.id}`}
                                            onMouseAction={onMouseAction}
                                            onFeedbackAction={onFeedbackAction}
                                        />
                                        <FeedbackCommentButton
                                            feedbackState={feedbackState}
                                            feedbackHoverState={feedbackHoverState}
                                            id={`condition-detection-${condition.id}`}
                                            onMouseAction={onMouseAction}
                                            onFeedbackAction={onFeedbackAction}
                                        />
                                    </div>
                                    {
                                        (feedbackState[`condition-detection-${condition.id}`].commentStatus === FeedbackCommentStatus.SELECTED || (feedbackState[`condition-detection-${condition.id}`].voteStatus === FeedbackVoteStatus.DOWNVOTE && feedbackState[`condition-detection-${condition.id}`].commentStatus !== FeedbackCommentStatus.SUBMITTED)) &&
                                        <FeedbackCommentInput
                                            id={`condition-detection-${condition.id}`}
                                            feedbackState={feedbackState}
                                            onFeedbackAction={onFeedbackAction}
                                            chatExchangeId={condition.chatExchangeId}
                                            onCommentSubmit={() => onFeedbackAction(`condition-detection-${condition.id}`, "commentStatus", FeedbackCommentStatus.SUBMITTED, condition.chatExchangeId, condition.id)}
                                        />
                                    }
                                </div>
                            }
                        </div>
                    ))
                }
                <Pagination className='d-flex justify-content-center' style={{ paddingTop: "6px", paddingBottom: "6px" }} onChange={(_, newPage) => setPage(newPage)} page={page} count={Math.ceil(filteredSortedData.length / MODAL_PAGINATION_COUNT)} variant="outlined" shape="rounded" />
            </CModalBody>
        </CModal>
    )

}