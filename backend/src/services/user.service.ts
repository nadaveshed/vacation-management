import { userRepository } from '../repositories/user.repository';
import { UserRole } from '../entities/User';
import { AppError } from '../middleware/error-handler';
import { logger } from '../utils/logger';
import type { CreateUserDto } from '../dto/user.dto';

export const userService = {
    createUser: async (dto: CreateUserDto) => {
        const existing = await userRepository.findByName(dto.name.trim());
        if (existing) {
            throw new AppError(409, `A user named "${dto.name.trim()}" already exists`);
        }
        logger.info('Creating user', { name: dto.name });
        const user = await userRepository.saveMany([{
            name: dto.name.trim(),
            role: UserRole.REQUESTER,
        }]);
        logger.info('User created', { id: user[0].id });
        return user[0];
    },

    getUsers: async () => {
        logger.info('Fetching all users');
        const users = await userRepository.findAll();
        logger.info('Users fetched', { count: users.length });
        return users;
    },

    seedUsers: async () => {
        const count = await userRepository.count();
        if (count > 0) {
            logger.warn('Seed skipped — users already exist');
            return null;
        }

        logger.info('Seeding initial users');
        const users = await userRepository.saveMany([
            { name: 'John Doe', role: UserRole.REQUESTER },
            { name: 'Jane Smith', role: UserRole.VALIDATOR },
        ]);
        logger.info('Users seeded successfully', { count: users.length });
        return users;
    },
};
