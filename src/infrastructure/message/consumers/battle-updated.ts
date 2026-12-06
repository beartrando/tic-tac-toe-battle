import * as battleProto from "../../../contracts/proto/battle";
import BattleUpdateUseCase from "../../../application/use-cases/battle/battle-update";
import UseCaseInterface from "../interfaces/use-case.interface";
import BattleProtoMapper from "../../grpc/mappers/battle.proto.mapper";
import logger from "@shared/logger";

export class BattleUpdatedConsumer implements UseCaseInterface<battleProto.BattleObject> {
    constructor(
        private readonly updateUseCase: BattleUpdateUseCase,
    ) {
    }

    async execute(topic: string, partition: number, messages: battleProto.BattleObject[]): Promise<void> {
        // по порядку: ошибка одного сообщения логируется и не мешает остальным
        for (const message of messages) {
            await this.handle(message);
        }
    }

    private async handle(message: battleProto.BattleObject): Promise<void> {
        try {
            // logger.log('battleUpdated');
            // logger.log(message);
            if (!message.id) {
                return;
            }
            await this.updateUseCase.execute(BattleProtoMapper.toDomain(message));
        } catch (error) {
            logger.error(`[Kafka] Failed to process message`, {
                rawValue: message.id,
                error,
            });
        }
    }

}

export default BattleUpdatedConsumer;
