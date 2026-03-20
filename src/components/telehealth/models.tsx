export enum DEVICE_ACCESS_STATUS {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected'
}

export type TeleHealthUserSettings = {
  userName: string,
  videoEffects: {
    videoSourceId: string | undefined,
    backgroundBlur: boolean;
    virtualBackground: boolean;
  };
  defaultSettings: OT.PublisherProperties;
}
