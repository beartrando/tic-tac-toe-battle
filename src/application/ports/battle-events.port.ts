import BattleEntity from "../../domain/battle/battle.entity";

/**
 * События battle-сервиса для других сервисов.
 */
export interface BattleEventsPublisher {
    timedOut(battle: BattleEntity): Promise<void>;
}

export default BattleEventsPublisher;
