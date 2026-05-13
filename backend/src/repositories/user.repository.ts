import { DeepPartial } from 'typeorm';
import { AppDataSource } from '../config/database';
import { User } from '../entities/User';

const repo = () => AppDataSource.getRepository(User);

export const userRepository = {
    findAll: () => repo().find(),

    findById: (id: number) => repo().findOneBy({ id }),

    count: () => repo().count(),

    findByName: (name: string) =>
        repo()
            .createQueryBuilder('u')
            .where('LOWER(u.name) = LOWER(:name)', { name })
            .getOne(),

    saveMany: (users: DeepPartial<User>[]) => repo().save(users),
};
