import Mpris from "gi://AstalMpris";
import { config } from "@lib/config";
import { type Accessor, bind, computed } from "gnim";

const mpris = Mpris.get_default();

const NO_TRACK: Track = { title: "", artist: "" };

interface History {
	order: Mpris.Player[];
	playing: Set<Mpris.Player>;
}

function isPlaying(player: Mpris.Player): boolean {
	return bind(player, "playback-status")() === Mpris.PlaybackStatus.PLAYING;
}

// player moves to front when it starts or stops playing
function updateHistory(
	players: Mpris.Player[],
	previous: History | undefined,
): History {
	const playing = new Set(players.filter(isPlaying));
	const wasPlaying = previous?.playing ?? new Set();
	const changed = players.filter(
		(player) => playing.has(player) !== wasPlaying.has(player),
	);
	const kept = (previous?.order ?? []).filter(
		(player) => players.includes(player) && !changed.includes(player),
	);
	const added = players.filter(
		(player) => !(changed.includes(player) || kept.includes(player)),
	);
	return { order: [...changed, ...kept, ...added], playing };
}

function pickPlayer({ order, playing }: History): Mpris.Player | null {
	return order.find((player) => playing.has(player)) ?? order[0] ?? null;
}

export interface Track {
	title: string;
	artist: string;
}

export function activePlayer(): Accessor<Mpris.Player | null> {
	const players = bind(mpris, "players");
	const history = computed<History>((previous) =>
		updateHistory(players(), previous),
	);
	return computed(() => pickPlayer(history()));
}

export function isPaused(player: Mpris.Player | null): boolean {
	return player !== null && !isPlaying(player);
}

export function playerIcon(player: Mpris.Player | null): string {
	const { icon } = config.widgets.player;

	if (!player) {
		return icon.default;
	}

	if (!isPlaying(player)) {
		return icon.paused;
	}

	return icon[bind(player, "entry")()] ?? icon.default;
}

export function playerTrack(player: Mpris.Player | null): Track {
	if (!player) {
		return NO_TRACK;
	}

	return {
		title: bind(player, "title")() ?? "",
		artist: bind(player, "artist")() ?? "",
	};
}

export function sameTrack(a: Track, b: Track): boolean {
	return a.title === b.title && a.artist === b.artist;
}

export function playerProgress(player: Mpris.Player | null): number {
	if (!player) {
		return 0;
	}

	const length = bind(player, "length")();

	if (length <= 0) {
		return 0;
	}

	return Math.min(Math.max(bind(player, "position")() / length, 0), 1);
}
