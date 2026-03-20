import { MouseEvent, SyntheticEvent, useState } from 'react';
import { DeleteModal } from '../../components/modals/DeleteModal';
import { useService } from '../../contexts/ServicesContext';
import PatientVitalsService from '../../services/PatientVitalsService';
import { t } from 'i18next';
import IconButton from '@mui/material/IconButton';
import { ReactComponent as Icon } from 'assets/images/patient-icons/XIcon.svg';

function stopPropagation(e: SyntheticEvent) {
  e.stopPropagation();
}

interface DeleteVitalSignButtonProps<TData> {
  value: TData;
  onDelete?: (vital: TData) => void;
  onOpen?: () =>  void;
  onClose?: () => void;
}

export const DeleteVitalSignButton = <TData extends { id: string }, >({ value, onDelete, onOpen, onClose }: DeleteVitalSignButtonProps<TData>) => {
  const [isOpened, setIsOpened] = useState(false);
  const servise = useService(PatientVitalsService);
  const opts = { entityName: t('global.entityNames.vitalSign') };

  function handleClick(e: MouseEvent<HTMLButtonElement>) {
    stopPropagation(e);
    handleVisible(!isOpened);
  }

  function handleVisible(visible: boolean) {
    setIsOpened(visible);
    if (visible) {
      onOpen?.();
    } else {
      onClose?.();
    }
  }

  async function handleDelete() {
    onDelete?.(value);
  }

  return (
    <>
      <IconButton color="error" size="small" onClick={handleClick}>
        <Icon fill="currentColor" />
      </IconButton>
      <div onClick={stopPropagation}>
        <DeleteModal
            visible={isOpened}
            handleVisible={handleVisible}
            deleteFunction={servise.DeletePatientVital}
            notificationMessage={t('global.notification.deleted', opts)}
            itemToDelete={value.id}
            callback={handleDelete}
            deleteText={t('global.modals.deleteText', opts)}
            deleteTitle={t('global.modals.deleteTitle', opts)}
        />
      </div>
    </>
  );
}