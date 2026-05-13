import { api } from './axios';
import type { User } from '@/types';

export const usersApi = {
    getAll: (): Promise<User[]> =>
        api.get<User[]>('/users').then(r => r.data),

    create: (name: string): Promise<User> =>
        api.post<User>('/users', { name }).then(r => r.data),
};
