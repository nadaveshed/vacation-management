import { api } from './axios';
import type { VacationRequest, SubmitVacationRequestDto, UpdateStatusDto, GetRequestsQuery } from '@/types';

export const vacationsApi = {
    getAll: (query?: GetRequestsQuery): Promise<VacationRequest[]> =>
        api.get<VacationRequest[]>('/vacations', { params: query }).then(r => r.data),

    submit: (dto: SubmitVacationRequestDto): Promise<VacationRequest> =>
        api.post<VacationRequest>('/vacations', dto).then(r => r.data),

    updateStatus: (id: number, dto: UpdateStatusDto): Promise<VacationRequest> =>
        api.patch<VacationRequest>(`/vacations/${id}`, dto).then(r => r.data),
};
