import { DeepPartial } from 'typeorm';
import { AppDataSource } from '../config/database';
import { VacationRequest, RequestStatus } from '../entities/VacationRequest';

const repo = () => AppDataSource.getRepository(VacationRequest);

export const vacationRepository = {
    findAll: ({
        user_id,
        status,
        sort_by = 'created_at',
        sort_order = 'desc',
    }: {
        user_id?: number;
        status?: RequestStatus;
        sort_by?: string;
        sort_order?: string;
    }) => {
        const qb = repo()
            .createQueryBuilder('request')
            .leftJoinAndSelect('request.user', 'user');

        if (user_id !== undefined) {
            qb.andWhere('request.user_id = :user_id', { user_id });
        }
        if (status !== undefined) {
            qb.andWhere('request.status = :status', { status });
        }

        const column = ['start_date', 'end_date', 'created_at'].includes(sort_by)
            ? sort_by
            : 'created_at';
        const order = sort_order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
        qb.orderBy(`request.${column}`, order);

        return qb.getMany();
    },

    findById: (id: number) => repo().findOneBy({ id }),

    findOverlapping: (user_id: number, start_date: string, end_date: string) =>
        repo()
            .createQueryBuilder('r')
            .where('r.user_id = :user_id', { user_id })
            .andWhere('r.status != :rejected', { rejected: RequestStatus.REJECTED })
            .andWhere('r.start_date <= :end_date', { end_date })
            .andWhere('r.end_date >= :start_date', { start_date })
            .getOne(),

    create: (data: DeepPartial<VacationRequest>) => repo().create(data),

    save: (entity: DeepPartial<VacationRequest>) => repo().save(entity),
};
