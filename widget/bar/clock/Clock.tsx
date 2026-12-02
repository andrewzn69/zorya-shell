import Gtk from "gi://Gtk?version=4.0";
import { pollInterval } from "@lib/config";
import { createPoll } from "@lib/poll";

export function Clock() {
	const time = createPoll("", pollInterval("clock"), () => {
		const date = new Date();
		return date.toLocaleTimeString("en-US", {
			hour: "2-digit",
			minute: "2-digit",
			hour12: false,
		});
	});

	return (
		<Gtk.Box class="clock-container">
			<Gtk.Label label={time} />
		</Gtk.Box>
	);
}
