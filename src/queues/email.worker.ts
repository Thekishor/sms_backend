import { Worker } from "bullmq";
import { sendEmail } from "../config/mail.config";
import logger, { logError } from "../config/logger";
import { bullmqRedis } from "../config/redis.config";

const worker = new Worker(
    "email",
    async (job) => {

        // for register email verification otp
        if (job.name === "email-verification") {

            const { email, subject, emailVerificationTemplate } = job.data;
            await sendEmail(email, subject, emailVerificationTemplate);
            logger.info(`Account/Email verification mail sent to ${email} at ${new Date().toISOString()} (job id: ${job.id})`);
        }

        // for reset password verification otp mail
        if (job.name === "password-reset") {

            const { email, subject, passwordResetTemplate } = job.data;
            await sendEmail(email, subject, passwordResetTemplate);
            logger.info(`Password reset mail sent to ${email} at ${new Date().toISOString()} (job id: ${job.id})`);
        }

        // for subscription expiry mail
        if (job.name === "subscription-expiry") {

            const { email, subject, subscriptionExpiryTemplate } = job.data;
            await sendEmail(email, subject, subscriptionExpiryTemplate);
            logger.info(`Subscription expiry mail sent to ${email} at ${new Date().toISOString()} (job id: ${job.id})`);
        }

        // for company status update
        if (job.name === "company-status-update") {

            const { email, subject, companyStatusTemplate } = job.data;
            await sendEmail(email, subject, companyStatusTemplate);
            logger.info(`Company status update mail sent to ${email} at ${new Date().toISOString()} (job id: ${job.id})`);
        }
    },
    {
        connection: bullmqRedis,
        concurrency: 5, // Number of concurrent jobs the worker can process
    }
);

worker.on("ready", () => {
    logger.info(`Email worker is ready at ${new Date().toISOString()}`);
})

worker.on("completed", (job) => {
    logger.info(`Job ${job.id} completed at ${new Date().toISOString()}`);
});

worker.on("failed", (job, error) => {
    logError(`Job ${job?.id} failed at ${new Date().toISOString()}:`, error);
});

worker.on("error", (error) => {
    logError(`Worker error at ${new Date().toISOString()}:`, error);
})