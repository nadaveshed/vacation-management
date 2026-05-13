import { defineStore } from 'pinia';
import { ref } from 'vue';
import { vacationsApi } from '@/api/vacations';
import { getErrorMessage } from '@/api/axios';
import type { VacationRequest, SubmitVacationRequestDto, UpdateStatusDto, GetRequestsQuery } from '@/types';

export const useVacationStore = defineStore('vacations', () => {
    const requests = ref<VacationRequest[]>([]);
    const loading = ref(false);
    const error = ref('');

    const fetchRequests = async (query?: GetRequestsQuery) => {
        loading.value = true;
        error.value = '';
        try {
            requests.value = await vacationsApi.getAll(query);
        } catch (err) {
            error.value = getErrorMessage(err);
        } finally {
            loading.value = false;
        }
    };

    // These throw so callers can show context-specific error messages in their own UI
    const submitRequest = async (dto: SubmitVacationRequestDto): Promise<VacationRequest> => {
        const request = await vacationsApi.submit(dto);
        requests.value.unshift(request);
        return request;
    };

    const updateStatus = async (id: number, dto: UpdateStatusDto): Promise<VacationRequest> => {
        const updated = await vacationsApi.updateStatus(id, dto);
        const idx = requests.value.findIndex(r => r.id === id);
        if (idx !== -1) requests.value[idx] = updated;
        return updated;
    };

    return { requests, loading, error, fetchRequests, submitRequest, updateStatus };
});
