import Gtk from "gi://Gtk?version=4.0";
import type { Countdown } from "./countdown";

export function CountdownBar({ countdown }: { countdown: Countdown }) {
	return (
		<Gtk.ProgressBar
			canTarget={false}
			class="toast-timer"
			fraction={countdown.left}
			slot="overlay"
			valign={Gtk.Align.END}
			visible={countdown.running}
		/>
	);
}
