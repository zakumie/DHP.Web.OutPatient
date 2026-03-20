import { RootState } from "reducers";
import { User } from "services/AdministrationService";

export const userSelector = (state: RootState) => state.auth.user as User
