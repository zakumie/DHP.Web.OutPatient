import { CallState } from '../../types';

export const getStatusText = (
  callState: CallState,
  durationFormatted: string,
  error: string | null
): string => {
  switch (callState) {
    case CallState.Connecting:
      return 'Connecting...';
    case CallState.Ringing:
      return 'Ringing...';
    case CallState.Connected:
      return durationFormatted;
    case CallState.Disconnecting:
      return 'Ending...';
    case CallState.Failed:
      return error ?? 'Failed';
    default:
      return '';
  }
};
