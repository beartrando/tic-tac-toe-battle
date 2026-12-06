import BattleBoardProtoMapper from "./battle-board.proto.mapper";
import * as battleProto from "../../../../contracts/proto/battle";
import BattleCellValueEnum from "../../../../domain/battle/enums/battle-cell-value.enum";

describe("BattleBoardProtoMapper.toDomain", () => {
    it("пустой список клеток — пустая доска (баттл до engine)", () => {
        const board = BattleBoardProtoMapper.toDomain([]);

        expect(board.cells).toHaveLength(9);
        expect(board.cells.every(c => c === BattleCellValueEnum.EMPTY)).toBe(true);
    });

    it("неполная доска — ошибка", () => {
        expect(() => BattleBoardProtoMapper.toDomain([battleProto.BattleCellValue.CELL_X]))
            .toThrow("BattleBoard must contain 9 cells");
    });
});
