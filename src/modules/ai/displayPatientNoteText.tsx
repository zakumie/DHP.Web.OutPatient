import { priorityColorMap } from "constants/conditionDetectionConstants";

export const displayPatientNoteText = (noteText: string, evidence: string[], priority: number) => {
    const color = priorityColorMap[priority as keyof typeof priorityColorMap]
    const escapedEvidence = evidence.map(e => e.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'));
    const pattern = `(${escapedEvidence.join("|")})`
    const regex = new RegExp(pattern, "gi")
    const parts = noteText.split(regex)
    return parts.map((part, i) =>
        evidence.some(e => e.toLowerCase() === part.toLowerCase()) ? (
          <span style={{ color: color }} key={i}>{part}</span>
        ) : (
          <span>{part}</span>
        )
      );
}