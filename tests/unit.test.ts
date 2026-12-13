import { it, expect } from "vitest";
import { roster, teams, history } from "../src/draft";
it("splits keepers and uses saved pairings to change otherwise equal teams", () => {
	const p = roster(
			"A;3;keeper\nB;3;keeper\nC;3;field\nD;3;field\nE;3;field\nF;3;field",
		),
		r = teams(p, [], 1),
		past = [
			{
				date: "2026-02-01",
				a: r.a.map((x) => x.name),
				b: r.b.map((x) => x.name),
			},
		],
		n = teams(p, past, 1);
	expect(r.a.filter((x) => x.keeper)).toHaveLength(1);
	expect(n.gap).toBe(0);
	expect(n.repeats).toBeLessThan(6);
	expect(n.a.map((x) => x.name)).not.toEqual(past[0].a);
	expect(() => history([...past, ...past])).toThrow(/duplicate/);
});
it("handles odd attendance and rejects duplicate nicknames", () => {
	const t = "A;3;field\nB;4;field\nC;3;field\nD;2;field\nE;3;field";
	const r = teams(roster(t), [], 0);
	expect(r.a).toHaveLength(2);
	expect(r.b).toHaveLength(3);
	expect(() => roster(t + "\na;3;field")).toThrow();
});
