import GLib from "gi://GLib";
import Gtk from "gi://Gtk?version=4.0";
import { createPoll } from "@lib/poll";
import type { DataUnit, UnitPrefix } from "@lib/types";
import { formatBytes, parseDuration } from "@lib/units";
import type { WidgetProps } from "@widget/defineWidget";
import { IconLabel } from "@widget/IconLabel";
import { createState } from "gnim";
import type { NetworkConfig } from "./config";

const RX_BYTES_FIELD = 1;
const TX_BYTES_FIELD = 9;

const ROUTE_IFACE_FIELD = 0;
const ROUTE_DESTINATION_FIELD = 1;
const ROUTE_METRIC_FIELD = 6;
const ROUTE_MASK_FIELD = 7;
const ANY_ADDRESS = "00000000";
const WHITESPACE = /\s+/u;
const SPEED_DECIMALS = 2;
const PER_SECOND = "/s";

interface Sample {
	iface: string;
	rxBytes: number;
	txBytes: number;
	monotonicTimeUs: number;
}

interface Speeds {
	upload: number;
	download: number;
}

function readLines(path: string): string[] {
	const [, contents] = GLib.file_get_contents(path);
	return new TextDecoder().decode(contents).split("\n");
}

function defaultRouteIface(): string | null {
	const routes = readLines("/proc/net/route")
		.map((line) => line.trim().split(WHITESPACE))
		.filter(
			(fields) =>
				fields[ROUTE_DESTINATION_FIELD] === ANY_ADDRESS &&
				fields[ROUTE_MASK_FIELD] === ANY_ADDRESS,
		)
		.sort(
			(a, b) =>
				Number.parseInt(a[ROUTE_METRIC_FIELD], 10) -
				Number.parseInt(b[ROUTE_METRIC_FIELD], 10),
		);
	if (routes.length === 0) {
		return null;
	}
	return routes[0][ROUTE_IFACE_FIELD];
}

function readSample(): Sample | null {
	const iface = defaultRouteIface();
	if (!iface) {
		return null;
	}

	const line = readLines("/proc/net/dev").find((entry) =>
		entry.trim().startsWith(`${iface}:`),
	);
	if (!line) {
		return null;
	}

	const fields = line.trim().split(WHITESPACE);
	return {
		iface,
		rxBytes: Number.parseInt(fields[RX_BYTES_FIELD], 10),
		txBytes: Number.parseInt(fields[TX_BYTES_FIELD], 10),
		monotonicTimeUs: GLib.get_monotonic_time(),
	};
}

function formatSpeed(
	bytesPerSecond: number,
	unit: DataUnit,
	prefix: UnitPrefix,
): string {
	return `${formatBytes(bytesPerSecond, SPEED_DECIMALS, unit, prefix)}${PER_SECOND}`;
}

export function Network({ config }: WidgetProps<NetworkConfig>) {
	const { icon, interval, unit, prefix } = config;
	const [hovered, setHovered] = createState(false);
	// a rate needs two samples a full interval apart, so the first poll only takes one
	let previous: Sample | null = null;

	const poll = (): Speeds => {
		const current = readSample();
		let rxRate = 0;
		let txRate = 0;
		// counters of two different interfaces can't be subtracted
		if (previous && current && previous.iface === current.iface) {
			const seconds =
				(current.monotonicTimeUs - previous.monotonicTimeUs) /
				GLib.USEC_PER_SEC;

			if (seconds > 0) {
				rxRate = Math.max(0, current.rxBytes - previous.rxBytes) / seconds;
				txRate = Math.max(0, current.txBytes - previous.txBytes) / seconds;
			}
		}
		previous = current;
		return { upload: txRate, download: rxRate };
	};

	const speeds = createPoll<Speeds>(
		{ upload: 0, download: 0 },
		parseDuration(interval),
		poll,
	);

	return (
		<Gtk.Box class="network-container">
			<Gtk.EventControllerMotion
				onNotifyContainsPointer={(self) => setHovered(self.containsPointer)}
			/>
			<IconLabel
				class="network-upload"
				hovered={hovered}
				icon={icon.upload}
				label={speeds.as(({ upload }) => formatSpeed(upload, unit, prefix))}
				settings={config}
			/>
			<IconLabel
				class="network-download"
				hovered={hovered}
				icon={icon.download}
				label={speeds.as(({ download }) => formatSpeed(download, unit, prefix))}
				settings={config}
			/>
		</Gtk.Box>
	);
}
