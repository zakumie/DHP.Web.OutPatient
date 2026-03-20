import { AxiosError } from "axios";
import CommonApi from "./CommonApi";
import endpoints from './endpoints.json'

export type TeleHealthAppointmentRequest = {
    orgid: string;
    recipientId: string;
    sendTo: string;
    sendMethod: number;
    domainName: string;
    encounterId?: string | undefined;
}

export type TeleHealthAppointment = {
    id: string;
    patientname: string;
    appointmentdate: Date;
    patientdob: Date;
    room: string;
}


export type VonageCredential = {
    apiKey: string,
    sessionId: string,
    token: string,
    username: string,
    isPatient: boolean,
    dob?: Date | undefined,
    facility?: string | undefined
}

export type TeleHealthPatientInfo = {
    name: string;
    dob: Date;
    admissionDate: Date;
    dos: Date;
    facility: string;
}

export class TeleHealthService extends CommonApi {
    GetTwilioToken = async (roomName: string): Promise<string> => {
        return await this.get(endpoints.GET_TWILIO_TOKEN, { roomName: roomName })
            .then((response) => {
                return response.data
            })
            .catch((e) => {
                console.log(e)
            })
    }

    GetVonageCredential = async (roomName: string): Promise<VonageCredential> => {
        return await this.get(endpoints.GET_VONAGE_CREDENTIAL, { roomName: roomName })
            .then((response) => {
                return response.data
            })
            .catch((e) => {
                console.log(e)
            })
    }

    StartAudioRecording = async (roomName: string): Promise<VonageCredential> => {
        return await this.get(endpoints.START_AUDIO_RECORDING, { roomName: roomName })
            .then((response) => {
                return response.data
            })
            .catch((e) => {
                console.log(e)
            })
    }

    StopAudioRecording = async (roomName: string): Promise<VonageCredential> => {
        return await this.get(endpoints.STOP_AUDIO_RECORDING, { roomName: roomName })
            .then((response) => {
                return response.data
            })
            .catch((e) => {
                console.log(e)
            })
    }

    UploadTeleHealthImage = async (image: string, encounterID: string): Promise<any> => {
        await this.post(endpoints.POST_TELEHEALTH_UPLOAD_IMAGE, { image: image, encounterId: encounterID })
            .then((response) => {
                return response.data;
            })
            .catch((e) => {
                console.error('Error uploading image:', e);
            });
    }


    GetTeleHealthPatientInfo = async (patientId: string, orgId: string, encounterId: string | undefined): Promise<TeleHealthPatientInfo> => {
        return await this.get(endpoints.GET_TELEHEALTH_PATIENT_INFO, { patientId: patientId, orgId: orgId, encounterId: encounterId ?? null })
            .then((response) => {
                return response.data
            })
            .catch((e) => {
                console.log(e)
            })
    }

    GetVonageCredentialWithCode = async (roomName: string, code: string): Promise<VonageCredential> => {
        return await this.get(endpoints.GET_VONAGE_CREDENTIAL_WITH_CODE, { roomName: roomName, code: code })
            .then((response) => {
                return response.data
            })
            .catch((e) => {
                console.log(e)
            })
    }


    ScheduleAppointment = async (request: TeleHealthAppointmentRequest): Promise<string> => {
        return await this.post(endpoints.POST_TELEHEALTH_APPOINTMENT, request)
            .then(response => {
                return response.data;
            })
            .catch(_ => {
                return undefined;
            });
    }
}