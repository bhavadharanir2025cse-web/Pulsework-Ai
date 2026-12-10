import sum from "../src/demo/sum.js";
import { expect, test } from "@jest/globals";

test("adds 6 + 2 to equal 8", () => {
    expect(sum(6, 2)).toBe(8);
});

test("adds 1+2 to equal 3", () => {
    expect(sum(1, 2)).toBe(3);
});

test ("adds -5+2 to equal -3", () => {
    expect(sum(-5, 2)).toBe(-3);
});

test ("adds 0+0 to equal 0", () => {
    expect(sum(0, 0)).toBe(0);
});
