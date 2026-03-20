import { buildLocalSupportReply } from "../../src/domain/logic/support-ai";

describe("support ai fallback", () => {
  it("returns an empathetic breathing prompt for anxiety messages", () => {
    const reply = buildLocalSupportReply("Сделай вдох на 4 секунды более эмпатично, мне тревожно.");

    expect(reply.message).toContain("вдох на 4 секунды");
    expect(reply.message).toContain("Я рядом");
    expect(reply.sourceLabel).toBe("Local calm guidance");
  });

  it("returns orientation guidance when the user is lost", () => {
    const reply = buildLocalSupportReply("Я потерялся и не понимаю где я.");

    expect(reply.message).toContain("ощущение опоры");
    expect(reply.message).toContain("что перед вами");
  });
});
