import type GLib from "gi://GLib";
import Gtk from "gi://Gtk?version=4.0";
import { type Accessor, createState, effect, onCleanup } from "gnim";
import type { Track } from "./players";
import { TextScroller } from "./TextScroller";

// keep in step with wipe keyframes in _player.scss
const WIPE_COVER_MS = 336;
const WIPE_MS = 800;

type Wipe = "wipe-a" | "wipe-b";

interface TrackSwap {
	shown: Accessor<Track>;
	wipe: Accessor<Wipe | null>;
}

function nextWipe(previous: Wipe | null): Wipe {
	if (previous === "wipe-a") {
		return "wipe-b";
	}

	return "wipe-a";
}

// new title shows once wipe covers old one
function trackSwap(track: Accessor<Track>): TrackSwap {
	const [shown, setShown] = createState(track.peek());
	const [wipe, setWipe] = createState<Wipe | null>(null);
	let lastWipe: Wipe | null = null;
	let timers: GLib.Source[] = [];

	const showLatest = () => {
		const next = track.peek();
		const { title } = shown.peek();

		if (title === "" || next.title === "" || title === next.title) {
			setShown(next);
			return;
		}

		lastWipe = nextWipe(lastWipe);
		setWipe(lastWipe);
		timers = [
			setTimeout(() => setShown(track.peek()), WIPE_COVER_MS),
			setTimeout(() => {
				setWipe(null);
				showLatest();
			}, WIPE_MS),
		];
	};

	effect(() => {
		track();

		if (wipe.peek() === null) {
			showLatest();
		}
	});

	onCleanup(() => {
		for (const timer of timers) {
			clearTimeout(timer);
		}
	});

	return { shown, wipe };
}

function TrackText({ track }: { track: Accessor<Track> }) {
	return (
		<Gtk.Box>
			<Gtk.Label
				class="player-title"
				label={track.as(({ title }) => title)}
				singleLineMode={true}
			/>
			<Gtk.Label
				class="player-artist"
				label={track.as(({ artist }) => artist)}
				singleLineMode={true}
				visible={track.as(({ artist }) => artist !== "")}
			/>
		</Gtk.Box>
	);
}

export function TrackView({
	track,
	hovered,
	maxWidth,
}: {
	track: Accessor<Track>;
	hovered: Accessor<boolean>;
	maxWidth: number;
}) {
	const { shown, wipe } = trackSwap(track);

	return (
		<Gtk.Overlay
			class={wipe.as((name) => ["player-track", name !== null && "wiping"])}
		>
			<TextScroller hovered={hovered} maxWidth={maxWidth} track={shown}>
				<TrackText track={shown} />
			</TextScroller>
			<Gtk.Box
				canTarget={false}
				class={wipe.as((name) => ["player-wipe", name])}
				slot="overlay"
			/>
		</Gtk.Overlay>
	);
}
