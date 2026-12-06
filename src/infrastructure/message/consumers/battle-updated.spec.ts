import BattleUpdatedConsumer from "./battle-updated";
import * as battleProto from "../../../contracts/proto/battle";
import type BattleUpdateUseCase from "../../../application/use-cases/battle/battle-update";

jest.mock("@shared/logger", () => ({__esModule: true, default: {log: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn()}}));
jest.mock("../../grpc/mappers/battle.proto.mapper", () => ({
    __esModule: true,
    default: {toDomain: (battle: {id: string}) => ({id: battle.id})},
}));

describe("BattleUpdatedConsumer", () => {
    test("по порядку, без id пропускается, ошибка одного не мешает остальным", async () => {
        const calls: string[] = [];
        const execute = jest.fn(async (battle: {id: string}) => {
            calls.push(battle.id);
            if (battle.id === "b1") {
                throw new Error("boom");
            }
        });

        const consumer = new BattleUpdatedConsumer({execute} as unknown as BattleUpdateUseCase);

        await consumer.execute("topic", 0, [
            battleProto.BattleObject.create({id: "b1"}),
            battleProto.BattleObject.create({id: ""}),
            battleProto.BattleObject.create({id: "b3"}),
        ]);

        expect(calls).toEqual(["b1", "b3"]);
    });
});
