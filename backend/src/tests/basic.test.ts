import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import { AppDataSource } from '../config/database';
import { app } from '../server';

beforeAll(async () => {
    await AppDataSource.initialize();
    await AppDataSource.query('TRUNCATE TABLE vacation_requests RESTART IDENTITY CASCADE');
    await AppDataSource.query('TRUNCATE TABLE users RESTART IDENTITY CASCADE');
});

afterAll(async () => {
    await AppDataSource.destroy();
});

// ─── Users ────────────────────────────────────────────────────────────────────

describe('Users', () => {
    it('GET /api/users — returns empty array initially', async () => {
        const res = await request(app).get('/api/users');
        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
    });

    it('POST /api/users/seed — seeds requester and validator', async () => {
        const res = await request(app).post('/api/users/seed');
        expect(res.status).toBe(201);
        expect(res.body.message).toMatch(/seeded/i);
    });

    it('POST /api/users/seed — returns 400 if already seeded', async () => {
        const res = await request(app).post('/api/users/seed');
        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/already seeded/i);
    });

    it('GET /api/users — returns 2 users after seed', async () => {
        const res = await request(app).get('/api/users');
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(2);
        expect(res.body[0]).toMatchObject({ name: 'John Doe', role: 'Requester' });
        expect(res.body[1]).toMatchObject({ name: 'Jane Smith', role: 'Validator' });
    });

    it('POST /api/users — creates a new user', async () => {
        const res = await request(app).post('/api/users').send({ name: 'Alice Brown' });
        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({ name: 'Alice Brown', role: 'Requester' });
        expect(res.body.id).toBeDefined();
    });

    it('POST /api/users — returns 409 for duplicate name', async () => {
        const res = await request(app).post('/api/users').send({ name: 'john doe' });
        expect(res.status).toBe(409);
        expect(res.body.message).toMatch(/already exists/i);
    });

    it('POST /api/users — returns 400 for missing name', async () => {
        const res = await request(app).post('/api/users').send({});
        expect(res.status).toBe(400);
        expect(res.body.errors[0].message).toMatch(/required/i);
    });
});

// ─── Submit vacation request ──────────────────────────────────────────────────

let firstVacationId: number;

describe('POST /api/vacations', () => {
    it('creates a vacation request', async () => {
        const res = await request(app).post('/api/vacations').send({
            user_id: 1,
            start_date: '2026-07-01',
            end_date: '2026-07-05',
            reason: 'Summer holiday',
        });
        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({
            user_id: 1,
            start_date: '2026-07-01',
            end_date: '2026-07-05',
            status: 'Pending',
        });
        expect(res.body.id).toBeDefined();
        firstVacationId = res.body.id;
    });

    it('returns 409 for an overlapping date range (partial overlap)', async () => {
        const res = await request(app).post('/api/vacations').send({
            user_id: 1,
            start_date: '2026-07-03',
            end_date: '2026-07-08',
        });
        expect(res.status).toBe(409);
        expect(res.body.message).toMatch(/overlaps/i);
    });

    it('returns 409 for an exact duplicate date range', async () => {
        const res = await request(app).post('/api/vacations').send({
            user_id: 1,
            start_date: '2026-07-01',
            end_date: '2026-07-05',
        });
        expect(res.status).toBe(409);
        expect(res.body.message).toMatch(/overlaps/i);
    });

    it('returns 404 when user_id does not exist', async () => {
        const res = await request(app).post('/api/vacations').send({
            user_id: 99999,
            start_date: '2026-10-01',
            end_date: '2026-10-05',
        });
        expect(res.status).toBe(404);
        expect(res.body.message).toMatch(/not found/i);
    });

    it('returns 400 when required fields are missing', async () => {
        const res = await request(app).post('/api/vacations').send({ user_id: 1 });
        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/validation/i);
        expect(res.body.errors).toBeInstanceOf(Array);
    });

    it('returns 400 when end_date is before start_date', async () => {
        const res = await request(app).post('/api/vacations').send({
            user_id: 1,
            start_date: '2026-07-10',
            end_date: '2026-07-05',
        });
        expect(res.status).toBe(400);
        expect(res.body.errors[0].message).toMatch(/end_date/i);
    });

    it('returns 400 for an invalid date format', async () => {
        const res = await request(app).post('/api/vacations').send({
            user_id: 1,
            start_date: '01-07-2026',
            end_date: '2026-07-10',
        });
        expect(res.status).toBe(400);
    });
});

// ─── Get vacation requests ────────────────────────────────────────────────────

describe('GET /api/vacations', () => {
    it('returns all requests', async () => {
        const res = await request(app).get('/api/vacations');
        expect(res.status).toBe(200);
        expect(res.body.length).toBeGreaterThan(0);
    });

    it('filters by user_id', async () => {
        const res = await request(app).get('/api/vacations?user_id=1');
        expect(res.status).toBe(200);
        res.body.forEach((r: { user_id: number }) => expect(r.user_id).toBe(1));
    });

    it('filters by status=Pending', async () => {
        const res = await request(app).get('/api/vacations?status=Pending');
        expect(res.status).toBe(200);
        res.body.forEach((r: { status: string }) => expect(r.status).toBe('Pending'));
    });

    it('returns sorted results by start_date asc', async () => {
        // Create a second request with an earlier date for user 2
        await request(app).post('/api/vacations').send({
            user_id: 1,
            start_date: '2026-11-01',
            end_date: '2026-11-03',
        });
        const res = await request(app).get('/api/vacations?sort_by=start_date&sort_order=asc');
        expect(res.status).toBe(200);
        const dates = res.body.map((r: { start_date: string }) => r.start_date);
        expect(dates).toEqual([...dates].sort());
    });

    it('returns 400 for an invalid status value', async () => {
        const res = await request(app).get('/api/vacations?status=Unknown');
        expect(res.status).toBe(400);
    });
});

// ─── Update status ────────────────────────────────────────────────────────────

describe('PATCH /api/vacations/:id', () => {
    it('approves a request', async () => {
        const res = await request(app)
            .patch(`/api/vacations/${firstVacationId}`)
            .send({ status: 'Approved' });
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('Approved');
    });

    it('returns 409 when updating an already-actioned request', async () => {
        // firstVacationId is now Approved — trying to approve it again should fail
        const res = await request(app)
            .patch(`/api/vacations/${firstVacationId}`)
            .send({ status: 'Approved' });
        expect(res.status).toBe(409);
        expect(res.body.message).toMatch(/already/i);
    });

    it('rejects a request with a comment', async () => {
        const created = await request(app).post('/api/vacations').send({
            user_id: 1,
            start_date: '2026-08-01',
            end_date: '2026-08-03',
        });
        const res = await request(app)
            .patch(`/api/vacations/${created.body.id}`)
            .send({ status: 'Rejected', comments: 'Overlaps with team leave' });
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('Rejected');
        expect(res.body.comments).toBe('Overlaps with team leave');
    });

    it('returns 400 when rejecting without a comment', async () => {
        const created = await request(app).post('/api/vacations').send({
            user_id: 1,
            start_date: '2026-09-01',
            end_date: '2026-09-05',
        });
        const res = await request(app)
            .patch(`/api/vacations/${created.body.id}`)
            .send({ status: 'Rejected' });
        expect(res.status).toBe(400);
        expect(res.body.errors[0].message).toMatch(/comments/i);
    });

    it('returns 404 for a non-existent request', async () => {
        const res = await request(app)
            .patch('/api/vacations/99999')
            .send({ status: 'Approved' });
        expect(res.status).toBe(404);
    });

    it('returns 400 for an invalid status value', async () => {
        const created = await request(app).post('/api/vacations').send({
            user_id: 1,
            start_date: '2026-12-01',
            end_date: '2026-12-05',
        });
        const res = await request(app)
            .patch(`/api/vacations/${created.body.id}`)
            .send({ status: 'Maybe' });
        expect(res.status).toBe(400);
    });
});
