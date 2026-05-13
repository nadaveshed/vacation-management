import { z } from 'zod';

export const createUserDto = z.object({
    name: z.string().min(1, 'name is required').max(100, 'name must be 100 characters or fewer'),
});

export type CreateUserDto = z.infer<typeof createUserDto>;
