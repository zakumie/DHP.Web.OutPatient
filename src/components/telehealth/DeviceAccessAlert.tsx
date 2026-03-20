import { DEVICE_ACCESS_STATUS } from './models';
interface DeviceAccessAlertProps {
  accessStatus: DEVICE_ACCESS_STATUS
}
export default function DeviceAccessAlert({ accessStatus }: DeviceAccessAlertProps) {
  const messageToDisplay =
    accessStatus === DEVICE_ACCESS_STATUS.PENDING
      ? 'To join the video room, your browser will request access to your cam and mic.'
      : 'It seems your browser is blocked from accessing your camera and/or microphone';

  return (
    <div>
      <h2>{messageToDisplay}</h2>
    </div>
  );
}
