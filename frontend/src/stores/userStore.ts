import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { usersApi } from '@/api/users';
import { getErrorMessage } from '@/api/axios';
import { UserRole, type User } from '@/types';

export const useUserStore = defineStore('users', () => {
    const users = ref<User[]>([]);
    const currentUser = ref<User | null>(null);
    const loading = ref(false);
    const error = ref('');

    const requesterUsers = computed(() =>
        users.value.filter(u => u.role === UserRole.REQUESTER)
    );

    const fetchUsers = async () => {
        loading.value = true;
        error.value = '';
        try {
            users.value = await usersApi.getAll();
            if (!currentUser.value && requesterUsers.value.length) {
                currentUser.value = requesterUsers.value[0];
            }
        } catch (err) {
            error.value = getErrorMessage(err);
        } finally {
            loading.value = false;
        }
    };

    // Throws — callers handle the error message in their own UI context
    const createUser = async (name: string): Promise<User> => {
        const user = await usersApi.create(name);
        users.value.push(user);
        return user;
    };

    const setCurrentUser = (user: User) => {
        currentUser.value = user;
    };

    return { users, currentUser, requesterUsers, loading, error, fetchUsers, createUser, setCurrentUser };
});
