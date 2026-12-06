import BattleTimeoutSweepUseCase from "./battle-timeout-sweep";
import BattleEntity from "../../../domain/battle/battle.entity";
import BattleStatusEnum from "../../../domain/battle/enums/battle-status.enum";
import BattlePlayerIds from "../../../domain/battle/value-objects/battle-player-ids.vo";
import BattleStatus from "../../../domain/battle/value-objects/battle-status.vo";
import ProfileId from "../../../domain/profile/value-objects/profile-id.vo";
import type BattleRepository from "../../../domain/battle/battle.repository";
import type BattleEventsPublisher from "../../ports/battle-events.port";

function makeBattle(status: BattleStatusEnum = BattleStatusEnum.Started): BattleEntity {
    return BattleEntity.create({
        playerIds: new BattlePlayerIds([new ProfileId("profile-1")]),
        status: BattleStatus.create(status),
    });
}

function build(staleBattles: BattleEntity[], timeoutSeconds = 180) {
    const saved: BattleEntity[] = [];
    const published: BattleEntity[] = [];

    const repository = {
        findStale: jest.fn().mockResolvedValue(staleBattles),
        save: jest.fn().mockImplementation(async (battle: BattleEntity) => {
            saved.push(battle);
            return battle;
        }),
    } as unknown as BattleRepository;

    const battleEvents = {
        timedOut: jest.fn().mockImplementation(async (battle: BattleEntity) => {
            published.push(battle);
        }),
    } satisfies BattleEventsPublisher;

    const useCase = new BattleTimeoutSweepUseCase(
        repository,
        battleEvents,
        timeoutSeconds,
    );

    return {useCase, repository, battleEvents, saved, published};
}

describe("BattleTimeoutSweepUseCase", () => {
    test("ищет баттлы, не менявшие статус дольше timeoutSeconds", async () => {
        const before = Date.now();
        const {useCase, repository} = build([]);

        await useCase.execute();

        expect(repository.findStale).toHaveBeenCalledTimes(1);

        const since = (repository.findStale as jest.Mock).mock.calls[0][0] as Date;
        const expected = 180 * 1000;

        expect(Math.abs((before - since.getTime()) - expected)).toBeLessThan(5000);
    });

    test("нет устаревших баттлов — ничего не сохраняется и не публикуется", async () => {
        const {useCase, battleEvents, saved} = build([]);

        const result = await useCase.execute();

        expect(result).toEqual([]);
        expect(saved).toEqual([]);
        expect(battleEvents.timedOut).not.toHaveBeenCalled();
    });

    test("устаревший баттл переводится в TimeOut и публикуется в battle.timeout", async () => {
        const staleBattle = makeBattle(BattleStatusEnum.Started);
        const {useCase, battleEvents, saved, published} = build([staleBattle]);

        const result = await useCase.execute();

        expect(result).toHaveLength(1);
        expect(result[0].status.value).toBe(BattleStatusEnum.TimeOut);
        expect(saved).toHaveLength(1);

        expect(battleEvents.timedOut).toHaveBeenCalledTimes(1);
        expect(published[0].status.value).toBe(BattleStatusEnum.TimeOut);
        expect(published[0].id.value).toBe(staleBattle.id.value);
    });

    test("обрабатывает несколько устаревших баттлов", async () => {
        const first = makeBattle(BattleStatusEnum.Created);
        const second = makeBattle(BattleStatusEnum.Matched);
        const {useCase, published} = build([first, second]);

        const result = await useCase.execute();

        expect(result.map((battle) => battle.status.value)).toEqual([
            BattleStatusEnum.TimeOut,
            BattleStatusEnum.TimeOut,
        ]);
        expect(published.map((battle) => battle.id.value)).toEqual([
            first.id.value,
            second.id.value,
        ]);
    });
});
