import { RateLimiter } from "./request-guard";

/** 5 sign-ups and 10 intake posts per IP per minute. */
export const signupLimiter = new RateLimiter(5, 60_000);
export const intakeLimiter = new RateLimiter(10, 60_000);
