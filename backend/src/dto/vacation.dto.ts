import { z } from 'zod';
import { RequestStatus } from '../entities/VacationRequest';

const dateString = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be in YYYY-MM-DD format');

const requestStatusEnum = z.enum(
    Object.values(RequestStatus) as [RequestStatus, ...RequestStatus[]],
    { error: `status must be one of: ${Object.values(RequestStatus).join(', ')}` }
);

const today = () => new Date(new Date().toISOString().slice(0, 10));

export const submitVacationRequestDto = z
    .object({
        user_id: z.coerce.number().int().positive({ message: 'user_id must be a positive integer' }),
        start_date: dateString,
        end_date: dateString,
        reason: z.string().optional(),
    })
    .refine(data => new Date(data.start_date) >= today(), {
        message: 'start_date cannot be in the past',
        path: ['start_date'],
    })
    .refine(data => new Date(data.end_date) >= new Date(data.start_date), {
        message: 'end_date must be on or after start_date',
        path: ['end_date'],
    });

export const updateStatusDto = z
    .object({
        status: requestStatusEnum,
        comments: z.string().optional(),
    })
    .refine(
        data =>
            data.status !== RequestStatus.REJECTED ||
            (data.comments !== undefined && data.comments.trim().length > 0),
        {
            message: 'comments are required when rejecting a request',
            path: ['comments'],
        }
    );

export const getRequestsQueryDto = z.object({
    user_id: z
        .string()
        .regex(/^\d+$/, 'user_id must be a number')
        .transform(Number)
        .optional(),
    status: requestStatusEnum.optional(),
    sort_by: z.enum(['start_date', 'end_date']).optional(),
    sort_order: z.enum(['asc', 'desc']).optional(),
});

export type SubmitVacationRequestDto = z.infer<typeof submitVacationRequestDto>;
export type UpdateStatusDto = z.infer<typeof updateStatusDto>;
export type GetRequestsQueryDto = z.infer<typeof getRequestsQueryDto>;
