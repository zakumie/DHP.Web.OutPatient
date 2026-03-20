import { AppointmentEventType } from "../constants/enums";

export function objectWithoutKey(object: any, key: string) {
    const {[key]: deletedKey, ...otherKeys} = object;
    return otherKeys;
}
export function mapAppointmentModelToEventModel(appointment:any) {
    return {        
        ...appointment.notification,
        id: appointment.appointmentId,
        title: appointment.title,
        orgId: appointment.orgId,
        note: appointment.note,
        start: appointment.starts,
        end: appointment.ends,
        allDay: appointment.allDay,
        className: appointment.className
    }
}
export function mapEventToAppointmentModel(event:any) {
    return {
        appointmentId: event.id,
        title: event.title,
        note: event.note,
        starts: event.start,
        ends: event.end,
        allDay:event.allDay,
        fromUserId: event.fromUserId,
        attendeeModels: [],
        createdBy: event.createdBy,
        updatedBy: event.updatedBy,
        teleHealth: !event.allDay,        
        recurrence: {}
    }
}
export function createAppointmentFilter(startDate:any, calendarViewType:any, userId:any,eventType: AppointmentEventType) {
    return {
        startDate: startDate,
        calendarViewType: calendarViewType,
        userId: userId,
        isNotificationCalendar: eventType === AppointmentEventType.Notification,
        organizationId:sessionStorage.getItem("sorgid")
    }
}

export function addHours(numOfHours: number, date = new Date()) {
    const dateCopy = new Date(date.getTime());  
    dateCopy.setTime(dateCopy.getTime() + numOfHours * 60 * 60 * 1000);  
    return dateCopy;
}