import Gtk from "gi://Gtk?version=4.0";
import { PROGRESS_DONE } from "./progress";

const { VERTICAL } = Gtk.Orientation;

export function ProgressMeter({ value }: { value: number }) {
	return (
		<Gtk.Box class="toast-progress" orientation={VERTICAL}>
			<Gtk.ProgressBar class="toast-meter" fraction={value / PROGRESS_DONE} />
			<Gtk.Label
				class="toast-progress-label"
				label={`${Math.round(value)}%`}
				xalign={0}
			/>
		</Gtk.Box>
	);
}
