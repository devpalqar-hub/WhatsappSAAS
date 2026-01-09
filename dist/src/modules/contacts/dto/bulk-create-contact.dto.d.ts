declare class BulkContactItem {
    phoneNumber: string;
    countryCode?: string;
    name?: string;
    email?: string;
    customField1?: string;
    customField2?: string;
    customField3?: string;
    customField4?: string;
    customField5?: string;
}
export declare class BulkCreateContactDto {
    contacts: BulkContactItem[];
}
export {};
