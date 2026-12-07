import Gtk from "gi://Gtk?version=4.0";
import { config, iconLabelSettings } from "@lib/config";
import { IconLabel } from "@widget/IconLabel";
import { type Accessor, computed, type GnimNode } from "gnim";
import {
	activePlayer,
	isPaused,
	playerIcon,
	playerProgress,
	playerTrack,
	sameTrack,
	type Track,
} from "./players";

function TrackText({ track }: { track: Accessor<Track> }) {
	return (
		<Gtk.Box>
			<Gtk.Label class="player-title" label={track.as(({ title }) => title)} />
			<Gtk.Label
				class="player-artist"
				label={track.as(({ artist }) => artist)}
				visible={track.as(({ artist }) => artist !== "")}
			/>
		</Gtk.Box>
	);
}

function TextScroller({ children }: { children: GnimNode }) {
	return (
		<Gtk.ScrolledWindow
			hscrollbarPolicy={Gtk.PolicyType.EXTERNAL}
			maxContentWidth={config.widgets.player.spacing.maxWidth}
			propagateNaturalWidth={true}
			vscrollbarPolicy={Gtk.PolicyType.NEVER}
		>
			{children}
		</Gtk.ScrolledWindow>
	);
}

export function Player() {
	const settings = iconLabelSettings(config.widgets.player);
	const active = activePlayer();
	const paused = computed(() => isPaused(active()));
	const icon = computed(() => playerIcon(active()));
	const track = computed(() => playerTrack(active()), { equals: sameTrack });
	const progress = computed(() => playerProgress(active()));

	return (
		<Gtk.Overlay
			class={paused.as((isPausedNow) => ["player", isPausedNow && "paused"])}
			visible={active.as((player) => player !== null)}
		>
			<IconLabel class="player-container" icon={icon} settings={settings}>
				<TextScroller>
					<TrackText track={track} />
				</TextScroller>
			</IconLabel>
			<Gtk.ProgressBar
				canTarget={false}
				class="player-progress"
				fraction={progress}
				slot="overlay"
				valign={Gtk.Align.END}
			/>
		</Gtk.Overlay>
	);
}
