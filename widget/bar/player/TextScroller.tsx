import GLib from "gi://GLib";
import Gtk from "gi://Gtk?version=4.0";
import { config } from "@lib/config";
import {
	type Accessor,
	bind,
	computed,
	createState,
	effect,
	type GnimNode,
	onCleanup,
} from "gnim";
import type { Track } from "./players";

// leg is one pass in one direction, with its holds
// leg lasts one second per this many px of overflow, plus extra seconds
const LEG_PX_PER_SECOND = 31;
const LEG_EXTRA_SECONDS = 3;
// share of leg that text holds still at each end
const LEG_HOLD = 0.18;
const LEG_MOVE = 1 - 2 * LEG_HOLD;

function easeInOut(progress: number): number {
	return (1 - Math.cos(Math.PI * progress)) / 2;
}

function scrollOffset(elapsedSeconds: number, overflow: number): number {
	const legSeconds = overflow / LEG_PX_PER_SECOND + LEG_EXTRA_SECONDS;
	const leg = Math.floor(elapsedSeconds / legSeconds);
	const legProgress = (elapsedSeconds % legSeconds) / legSeconds;
	const moveProgress = Math.min(
		Math.max((legProgress - LEG_HOLD) / LEG_MOVE, 0),
		1,
	);
	const offset = overflow * easeInOut(moveProgress);

	// every other leg scrolls back to start
	if (leg % 2 === 1) {
		return overflow - offset;
	}

	return offset;
}

// keeps scrolling until scope that calls it is disposed
function scrollBackAndForth(scroller: Gtk.ScrolledWindow): void {
	const adjustment = scroller.hadjustment;
	let startUs: number | null = null;

	const tick = scroller.add_tick_callback((_widget, clock) => {
		const nowUs = clock.get_frame_time();
		startUs ??= nowUs;

		adjustment.value = scrollOffset(
			(nowUs - startUs) / GLib.USEC_PER_SEC,
			adjustment.upper - adjustment.pageSize,
		);

		return GLib.SOURCE_CONTINUE;
	});

	onCleanup(() => {
		scroller.remove_tick_callback(tick);
		adjustment.value = 0;
	});
}

function contentWidth(scroller: Gtk.ScrolledWindow): number {
	const content = scroller.get_child();

	if (!content) {
		return 0;
	}

	return Math.min(
		content.measure(Gtk.Orientation.HORIZONTAL, -1)[1],
		config.widgets.player.spacing.maxWidth,
	);
}

export function TextScroller({
	track,
	hovered,
	children,
}: {
	track: Accessor<Track>;
	hovered: Accessor<boolean>;
	children: GnimNode;
}) {
	const scroller = new Gtk.ScrolledWindow({
		hscrollbarPolicy: Gtk.PolicyType.EXTERNAL,
		vscrollbarPolicy: Gtk.PolicyType.NEVER,
	});
	const adjustment = scroller.hadjustment;
	const overflows = computed(
		() => bind(adjustment, "upper")() > bind(adjustment, "page-size")(),
	);
	const fades = computed(() => overflows() && !hovered());
	const [width, setWidth] = createState(0);

	effect(() => {
		// new text starts scrolling from its start
		track();
		if (hovered() && overflows()) {
			scrollBackAndForth(scroller);
		}
	});

	effect(() => {
		track();

		scroller.add_tick_callback(() => {
			setWidth(contentWidth(scroller));
			return GLib.SOURCE_REMOVE;
		});
	});

	return (
		<Gtk.Overlay>
			<Gtk.ScrolledWindow
				class="player-scroller"
				construct={scroller}
				css={width.as((px) => `min-width: ${px}px;`)}
			>
				{children}
			</Gtk.ScrolledWindow>
			<Gtk.Box
				canTarget={false}
				class="player-fade"
				slot="overlay"
				visible={fades}
			/>
		</Gtk.Overlay>
	);
}
