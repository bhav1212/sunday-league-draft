export type Player = { name: string; skill: number; keeper: boolean };
export type Match = { date: string; a: string[]; b: string[] };
export const demo =
	"Cedar;4;keeper\nRook;3;field\nFlint;5;field\nReed;2;field\nMaple;4;field\nWren;4;keeper\nOak;3;field\nSwift;2;field\nBirch;4;field\nLark;3;field";
const key = (n: string) => n.trim().normalize("NFKC").toLowerCase();
export function roster(text: string) {
	const seen = new Set<string>();
	const ps = text
		.trim()
		.split(/\r?\n/)
		.filter((s) => s.trim())
		.map((line, i) => {
			const [name, r, role, ...more] = line.split(";").map((s) => s.trim());
			if (
				!name ||
				name.length > 40 ||
				seen.has(key(name)) ||
				more.length ||
				!["field", "keeper"].includes(role) ||
				!Number.isInteger(+r) ||
				+r < 1 ||
				+r > 5
			)
				throw Error(
					`Line ${i + 1}: use a distinct nickname; skill 1–5; field or keeper.`,
				);
			seen.add(key(name));
			return { name, skill: +r, keeper: role === "keeper" };
		});
	if (ps.length < 4 || ps.length > 20)
		throw Error("Use 4–20 players per match.");
	return ps;
}
const pair = (a: string, b: string) => JSON.stringify([key(a), key(b)].sort());
function allPairs(names: string[]) {
	return names.flatMap((p, i) => names.slice(i + 1).map((q) => pair(p, q)));
}
export function history(raw: unknown): Match[] {
	if (!Array.isArray(raw) || raw.length > 1000)
		throw Error("Invalid match history.");
	const dates = new Set<string>();
	return raw.map((m) => {
		if (
			!m ||
			typeof m.date !== "string" ||
			!/^\d{4}-\d\d-\d\d$/.test(m.date) ||
			!Number.isFinite(Date.parse(m.date)) ||
			new Date(m.date).toISOString().slice(0, 10) !== m.date ||
			dates.has(m.date) ||
			!Array.isArray(m.a) ||
			!Array.isArray(m.b) ||
			m.a.length < 2 ||
			m.b.length < 2 ||
			m.a.length + m.b.length > 20
		)
			throw Error("Invalid or duplicate match date or team.");
		const names = [...m.a, ...m.b];
		if (
			!names.every(
				(n) => typeof n === "string" && n.trim() && n.length <= 40,
			) ||
			new Set(names.map(key)).size !== names.length
		)
			throw Error("Invalid players in match history.");
		dates.add(m.date);
		return { date: m.date, a: [...m.a], b: [...m.b] };
	});
}
export function teams(ps: Player[], past: Match[], priority: number) {
	if (![0, 1, 2].includes(priority)) throw Error("Unknown balance setting.");
	const counts = new Map<string, number>();
	for (const m of past)
		for (const k of [...allPairs(m.a), ...allPairs(m.b)])
			counts.set(k, (counts.get(k) ?? 0) + 1);
	const n = ps.length,
		need = Math.floor(n / 2),
		total = ps.reduce((s, p) => s + p.skill, 0),
		keepers = ps.filter((p) => p.keeper).length;
	const M = ps.map((p) => ps.map((q) => counts.get(pair(p.name, q.name)) ?? 0)),
		flags = Array<boolean>(n).fill(false);
	let best = Infinity,
		choice: boolean[] = [],
		gap = 0,
		repeats = 0;
	function visit(i: number, k: number, skills: number, gk: number) {
		if (k > need || n - i < need - k) return;
		if (i === n) {
			if (Math.abs(gk - (keepers - gk)) > 1) return;
			const delta = Math.abs(skills / need - (total - skills) / (n - need));
			let r = 0;
			for (let j = 0; j < n; j++)
				for (let z = j + 1; z < n; z++) if (flags[j] === flags[z]) r += M[j][z];
			const cost =
				delta +
				([0.05, 0.5, 2][priority] * r) /
					((need * (need - 1)) / 2 + ((n - need) * (n - need - 1)) / 2);
			if (cost < best - 1e-10) {
				choice = [...flags];
				best = cost;
				gap = delta;
				repeats = r;
			}
			return;
		}
		flags[i] = true;
		visit(i + 1, k + 1, skills + ps[i].skill, gk + Number(ps[i].keeper));
		flags[i] = false;
		if (i !== 0 || n % 2 !== 0) visit(i + 1, k, skills, gk);
	}
	visit(0, 0, 0, 0);
	if (!choice.length)
		throw Error("No valid split satisfies the keeper constraint.");
	return {
		a: ps.filter((_, i) => choice[i]),
		b: ps.filter((_, i) => !choice[i]),
		gap,
		repeats,
	};
}
