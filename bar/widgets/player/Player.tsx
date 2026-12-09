import Gtk from "gi://Gtk?version=4.0";
import type { WidgetProps } from "@bar/defineWidget";
import { IconLabel } from "@components/icon-label/IconLabel";
import { computed, createState } from "gnim";
import type { PlayerConfig } from "./config";
import {
	activePlayer,
	isPaused,
	playerIcon,
	playerProgress,
	playerTrack,
	sameTrack,
} from "./players";
import { TrackView } from "./TrackView";

export function Player({ config }: WidgetProps<PlayerConfig>) {
	const active = activePlayer();
	const paused = computed(() => isPaused(active()));
	const icon = computed(() => playerIcon(active(), config.icon));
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
				settings={config}
			>
				<TrackView
					hovered={hovered}
					maxWidth={config.spacing.maxWidth}
					track={track}
				/>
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
