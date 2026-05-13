import { createLogger, format, transports } from 'winston';

const { combine, colorize, timestamp, printf, errors } = format;

const devFormat = combine(
    colorize({ all: true }),
    timestamp({ format: 'HH:mm:ss' }),
    errors({ stack: true }),
    printf(({ level, message, timestamp: ts, stack, ...meta }) => {
        const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
        return `[${ts}] ${level}: ${stack ?? message}${metaStr}`;
    })
);

const prodFormat = combine(
    timestamp(),
    errors({ stack: true }),
    format.json()
);

export const logger = createLogger({
    level: process.env.LOG_LEVEL || 'http',
    levels: { error: 0, warn: 1, info: 2, http: 3, debug: 4 },
    format: process.env.NODE_ENV === 'production' ? prodFormat : devFormat,
    transports: [new transports.Console()],
});
