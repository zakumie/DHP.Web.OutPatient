import { CBadge } from "@coreui/react-pro";
import { t } from "i18next";
import { User } from "../services/AdministrationService";

export const getBadge = (user: User) => {
    let color = "success";
    let status = t('usermanager.userstatus.active');
    if (user.locked) {
      color = "danger";
      status = t('usermanager.userstatus.locked');
    }
    else {
      if (user.lastlogin == null) {
        if (!user.emailconfirmed) {
          color = "warning";
          status = t('usermanager.userstatus.pending');
        }
        else {
          color = "secondary";
          status = t('usermanager.userstatus.nevervisited');
        }
      }
    }
    return (
      <td>
        <CBadge color={color}>{status}</CBadge>
      </td>)
  }