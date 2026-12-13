import { roster, teams, history, demo, type Match } from "./draft";
import "./style.css";
const el = <T extends HTMLElement>(id: string) =>
		document.getElementById(id) as T,
	msg = (s: string) => {
		el("status").textContent = s;
	},
	key = "sunday-draft-history-v1";
let matches: Match[] = [],
	result: ReturnType<typeof teams> | null = null;
function count() {
	el("count").textContent =
		`${matches.length} recorded match dates. Match history stays in this browser.`;
}
function clear() {
	result = null;
	el("a").replaceChildren();
	el("b").replaceChildren();
	el("stats").textContent = "";
	el<HTMLButtonElement>("sheet").disabled = true;
	el<HTMLButtonElement>("played").disabled = true;
}
function guard(fn: () => void | Promise<void>) {
	return () =>
		Promise.resolve()
			.then(fn)
			.catch((e: Error) => msg(e.message));
}
function save(next: Match[]) {
	const checked = history(next);
	localStorage.setItem(key, JSON.stringify(checked));
	matches = checked;
	count();
}
function run() {
	clear();
	result = teams(
		roster(el<HTMLTextAreaElement>("roster").value),
		matches,
		Number(el<HTMLSelectElement>("weight").value),
	);
	for (const id of ["a", "b"] as const)
		for (const p of result[id]) {
			const li = document.createElement("li");
			li.textContent = `${p.name}${p.keeper ? " (GK)" : ""} · ${p.skill}`;
			el(id).append(li);
		}
	el("stats").textContent =
		`Average skill gap ${result.gap.toFixed(2)} / 5. Historical teammate pairings repeated: ${result.repeats}.`;
	el<HTMLButtonElement>("sheet").disabled = false;
	el<HTMLButtonElement>("played").disabled = false;
	msg("Proposed teams. History changes only when you record the match.");
}
function download(s: string, n: string, type: string) {
	const u = URL.createObjectURL(new Blob([s], { type })),
		a = document.createElement("a");
	a.href = u;
	a.download = n;
	a.click();
	setTimeout(() => URL.revokeObjectURL(u), 1500);
}
el("draft").onclick = guard(run);
el("demo").onclick = guard(() => {
	el<HTMLTextAreaElement>("roster").value = demo;
	run();
});
el("roster").oninput = clear;
el("weight").onchange = clear;
el("date").onchange = clear;
el("played").onclick = guard(() => {
	if (!result) throw Error("Draft a team first.");
	const day = el<HTMLInputElement>("date").value;
	save([
		...matches,
		{
			date: day,
			a: result.a.map((p) => p.name),
			b: result.b.map((p) => p.name),
		},
	]);
	el<HTMLButtonElement>("played").disabled = true;
	msg("Recorded. The next draft will consider these teammate pairs.");
});
el("sheet").onclick = () => {
	if (result)
		download(
			`Match: ${el<HTMLInputElement>("date").value}\n\nHome\n${result.a.map((p) => p.name + (p.keeper ? " (GK)" : "")).join("\n")}\n\nAway\n${result.b.map((p) => p.name + (p.keeper ? " (GK)" : "")).join("\n")}\n`,
			"team-sheet.txt",
			"text/plain",
		);
};
el("backup").onclick = () =>
	download(
		JSON.stringify(matches, null, 2),
		"match-history.json",
		"application/json",
	);
el<HTMLInputElement>("restore").onchange = guard(async () => {
	const f = el<HTMLInputElement>("restore").files?.[0];
	if (!f) return;
	if (f.size > 2e6) throw Error("History file is too large.");
	const next = history(JSON.parse(await f.text()));
	if (matches.length && !confirm("Replace the current local match history?"))
		return;
	save(next);
	clear();
	msg("Match history restored.");
});
const d = new Date();
el<HTMLInputElement>("date").value = [
	d.getFullYear(),
	String(d.getMonth() + 1).padStart(2, "0"),
	String(d.getDate()).padStart(2, "0"),
].join("-");
try {
	const raw = localStorage.getItem(key);
	if (raw) matches = history(JSON.parse(raw));
} catch (e) {
	msg(`History unavailable: ${(e as Error).message}`);
}
count();
