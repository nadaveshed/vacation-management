import axios from 'axios';

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api',
    headers: { 'Content-Type': 'application/json' },
});

export const getErrorMessage = (err: unknown): string => {
    if (axios.isAxiosError(err) && err.response?.data) {
        const data = err.response.data as { errors?: { message: string }[]; message?: string };
        if (data.errors?.length) return data.errors.map(e => e.message).join(' · ');
        if (data.message) return data.message;
    }
    return 'Could not reach the server.';
};
