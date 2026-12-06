import logger from "@shared/logger";
import LifecycleComponent from "./ports/lifecycle.port";
import {TimerService} from "@shared/timer";

export class Application {
    constructor(
        private readonly grpcService: LifecycleComponent,
        private readonly dbService: LifecycleComponent,
        private readonly jobService: LifecycleComponent,
        private readonly messageService: LifecycleComponent,
        private readonly battleTimeoutTimerService: TimerService<string, string>,
        private readonly battleTimeoutTimerKey: string,
    ) {
    }

    async start(): Promise<void> {
        const shutdown = async () => {
            logger.info("🛑 Shutting down...");

            await this.stop();

            process.exit(0);
        };

        process.on("SIGINT", shutdown);
        process.on("SIGTERM", shutdown);

        try {
            await this.messageService.start();
            await this.jobService.start();
            await this.dbService.start();
            await this.grpcService.start();
            this.battleTimeoutTimerService.start(
                this.battleTimeoutTimerKey,
                this.battleTimeoutTimerKey,
            );
            logger.info(
                '🚀 Battle service started',
            );
        } catch (err) {
            logger.error(
                {err},
                '💥 Failed to start Battle service',
            );
            process.exit(1);
        }
    }

    async stop() {
        this.battleTimeoutTimerService.stop(this.battleTimeoutTimerKey);
        await this.grpcService.stop();
        await this.dbService.stop();
        await this.jobService.stop();
        await this.messageService.stop();
    }
}

export default Application;
