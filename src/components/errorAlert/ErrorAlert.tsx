import {Alert} from "@mui/material";
import {getNestedErrorMessages} from "../../utils/getNestedErrorMessages/getNestedErrorMessages";

export function ErrorAlert({ error }: { error: Error }) {
    const message = getNestedErrorMessages(error);

    return <Alert severity="error">{message}</Alert>
}