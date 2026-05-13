import { vacationRepository } from '../repositories/vacation.repository';
import { userRepository } from '../repositories/user.repository';
import { AppError } from '../middleware/error-handler';
import { logger } from '../utils/logger';
import { RequestStatus } from '../entities/VacationRequest';
import type {
    GetRequestsQueryDto,
    SubmitVacationRequestDto,
    UpdateStatusDto,
} from '../dto/vacation.dto';

export const vacationService = {
    submitRequest: async (dto: SubmitVacationRequestDto) => {
        logger.info('Submitting vacation request', { user_id: dto.user_id, start_date: dto.start_date, end_date: dto.end_date });

        const user = await userRepository.findById(dto.user_id);
        if (!user) {
            throw new AppError(404, `User with id ${dto.user_id} not found`);
        }

        const overlap = await vacationRepository.findOverlapping(dto.user_id, dto.start_date, dto.end_date);
        if (overlap) {
            logger.warn('Overlapping vacation request found', { user_id: dto.user_id, existing_id: overlap.id });
            throw new AppError(409, `Date range overlaps with an existing request (${overlap.start_date} – ${overlap.end_date})`);
        }

        const entity = vacationRepository.create(dto);
        return vacationRepository.save(entity);
    },

    getRequests: (query: GetRequestsQueryDto) => {
        logger.info('Fetching vacation requests', { query });
        return vacationRepository.findAll(query);
    },

    updateStatus: async (id: number, dto: UpdateStatusDto) => {
        logger.info('Updating vacation request status', { id, status: dto.status });
        const request = await vacationRepository.findById(id);

        if (!request) {
            logger.warn('Vacation request not found', { id });
            return null;
        }

        if (request.status !== RequestStatus.PENDING) {
            logger.warn('Attempt to update a non-pending request', { id, current: request.status });
            throw new AppError(409, `Request is already ${request.status.toLowerCase()} and cannot be changed`);
        }

        Object.assign(request, dto);
        const updated = await vacationRepository.save(request);
        logger.info('Vacation request status updated', { id, status: dto.status });
        return updated;
    },
};
