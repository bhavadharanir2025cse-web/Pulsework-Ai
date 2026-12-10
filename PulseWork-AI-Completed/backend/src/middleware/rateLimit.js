import rateLimit from "express-rate-limit";

const aiRateLimiter = rateLimit({
    windowMs: 5 * 60 * 1000,
    limit: 5,
    keyGenerator: (req) => String(req.user.userId),
    handler: (_req, res) => {
        res.status(429).json({
            error: "Too many AI requests. Please try again in five minutes."
        });
    }
});

export default aiRateLimiter;