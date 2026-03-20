export type Address = {    
    id?: string,
    personId?: string,
    insuranceId?: string,
    orgId?: string,
    addrTypeRefId: number,
    street1: string,
    street2?: string,
    city: string,
    state: string,
    stateName?: string,
    zip: string,
    zip4?: string,
    createdDate?: Date,
    createdBy?: string,
    updatedDate?: Date,
    updatedBy?: string,
    entityName?: string,
    dataSource?:string
}

export type Communication = {
    id?: string,
    personId?: string,
    insuranceId?: string,
    orgId?: string,
    commTypeRefId: number,
    commValue: string,
    isPreferredComm?: boolean,
    createdDate?: Date,
    createdBy?: string,
    updatedDate?: Date,
    updatedBy?: string
    entityName?: string,
    dataSource?:string
}