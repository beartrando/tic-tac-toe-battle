import BattleEventsPublisher from "../../application/ports/battle-events.port";
import BattleEntity from "../../domain/battle/battle.entity";
import JobService from "../job/service";
import BattleProtoMapper from "../grpc/mappers/battle.proto.mapper";

export class JobBattleEventsPublisher implements BattleEventsPublisher {
    constructor(
        private readonly jobService: JobService,
        private readonly battleTimeoutTopic: string,
    ) {
    }

    async timedOut(battle: BattleEntity): Promise<void> {
        await this.jobService.enqueue(this.battleTimeoutTopic, BattleProtoMapper.toProto(battle));
    }
}

export default JobBattleEventsPublisher;
