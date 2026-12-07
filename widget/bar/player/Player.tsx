import Gtk from "gi://Gtk?version=4.0";
import { config, iconLabelSettings } from "@lib/config";
import { IconLabel } from "@widget/IconLabel";
import { type Accessor, computed, createState } from "gnim";
import {
	activePlayer,
	isPaused,
	playerIcon,
	playerProgress,
	playerTrack,
	sameTrack,
	type Track,
} from "./players";
import { TextScroller } from "./TextScroller";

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

export function Player() {
	const settings = iconLabelSettings(config.widgets.player);
	const active = activePlayer();
	const paused = computed(() => isPaused(active()));
	const icon = computed(() => playerIcon(active()));
	const track = computed(() => playerTrack(active()), { equals: sameTrack });
	const progress = computed(() => playerProgress(active()));
	const [hovered, setHovered] = createState(false);

	return (
		<Gtk.Overlay
			class={paused.as((isPausedNow) => ["player", isPausedNow && "paused"])}
			visible={active.as((player) => player !== null)}
		>
			<Gtk.EventControllerMotion
				onNotifyContainsPointer={(self) => setHovered(self.containsPointer)}
			/>
			<IconLabel
				class="player-container"
				hovered={hovered}
				icon={icon}
				settings={settings}
			>
				<TextScroller hovered={hovered} track={track}>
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
