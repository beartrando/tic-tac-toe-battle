import BattleTerminatedConsumer from "./battle-terminated";
import type BattleTerminateUseCase from "../../../application/use-cases/battle/battle-terminate";

jest.mock("@shared/logger", () => ({__esModule: true, default: {log: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn()}}));

describe("BattleTerminatedConsumer", () => {
    test("обрабатывает пачку по порядку, ошибка одного не мешает остальным", async () => {
        const calls: string[] = [];
        const execute = jest.fn(async (battleId: {value: string}) => {
            calls.push(battleId.value);
            if (battleId.value === "b2") {
                throw new Error("boom");
            }
        });

        const consumer = new BattleTerminatedConsumer({execute} as unknown as BattleTerminateUseCase);

        await consumer.execute("topic", 0, [{battleId: "b1"}, {battleId: "b2"}, {battleId: "b3"}]);

        expect(calls).toEqual(["b1", "b2", "b3"]);
    });
});
