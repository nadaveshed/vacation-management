import { AppDataSource } from './config/database';
import { User, UserRole } from './entities/User';
import { VacationRequest, RequestStatus } from './entities/VacationRequest';
import { logger } from './utils/logger';

export const runSeed = async () => {
    const userRepo = AppDataSource.getRepository(User);
    const vacationRepo = AppDataSource.getRepository(VacationRequest);

    let john = await userRepo
        .createQueryBuilder('u')
        .where('LOWER(u.name) = LOWER(:name)', { name: 'John Doe' })
        .getOne();

    if (!john) {
        john = await userRepo.save(userRepo.create({ name: 'John Doe', role: UserRole.REQUESTER }));
        logger.info('Seeded default user: John Doe', { id: john.id });
    }

    const count = await vacationRepo.count();
    if (count === 0) {
        await vacationRepo.save([
            {
                user_id: john.id,
                start_date: '2026-06-01',
                end_date: '2026-06-05',
                reason: 'Family vacation',
                status: RequestStatus.APPROVED,
            },
            {
                user_id: john.id,
                start_date: '2026-07-10',
                end_date: '2026-07-15',
                reason: 'Summer break',
                status: RequestStatus.PENDING,
            },
            {
                user_id: john.id,
                start_date: '2026-05-01',
                end_date: '2026-05-03',
                reason: 'Personal days',
                status: RequestStatus.REJECTED,
                comments: 'Busy period, cannot approve',
            },
            {
                user_id: john.id,
                start_date: '2026-09-15',
                end_date: '2026-09-20',
                reason: 'Conference trip',
                status: RequestStatus.PENDING,
            },
        ]);
        logger.info('Seeded dummy vacation requests');
    }
};
