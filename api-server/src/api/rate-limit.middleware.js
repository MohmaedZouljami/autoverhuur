import { rateLimit } from "express-rate-limit";

// Voor alle routes: maximaal 100 aanvragen per minuut per IP-adres
export const generalLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 100,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { error: "Te veel aanvragen, probeer het straks opnieuw" }
});

// Alleen voor login: maximaal 5 mislukte pogingen per 15 minuten
export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { error: "Te veel mislukte pogingen, probeer het over 15 minuten opnieuw" }
});