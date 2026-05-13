export enum UserRole {
    REQUESTER = 'Requester',
    VALIDATOR = 'Validator',
}

export enum RequestStatus {
    PENDING = 'Pending',
    APPROVED = 'Approved',
    REJECTED = 'Rejected',
}

export interface User {
    id: number;
    name: string;
    role: UserRole;
}

export interface VacationRequest {
    id: number;
    user_id: number;
    user?: User;
    start_date: string;
    end_date: string;
    reason?: string;
    status: RequestStatus;
    comments?: string;
    created_at: string;
}

export interface SubmitVacationRequestDto {
    user_id: number;
    start_date: string;
    end_date: string;
    reason?: string;
}

export interface UpdateStatusDto {
    status: RequestStatus;
    comments?: string;
}

export interface GetRequestsQuery {
    user_id?: number;
    status?: RequestStatus;
    sort_by?: 'start_date' | 'end_date';
    sort_order?: 'asc' | 'desc';
}
