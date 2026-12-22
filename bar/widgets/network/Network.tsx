import GLib from "gi://GLib";
import Gtk from "gi://Gtk?version=4.0";
import type { WidgetProps } from "@bar/defineWidget";
import { IconLabel } from "@components/icon-label/IconLabel";
import { createPoll } from "@lib/poll";
import { readProcFile } from "@lib/proc";
import {
	type DataUnit,
	formatBytes,
	parseDuration,
	type UnitPrefix,
} from "@lib/units";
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
const UNREADABLE = "?";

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

function defaultRouteIface(routeTable: string): string | null {
	const routes = routeTable
		.split("\n")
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

function readSample(routeTable: string, deviceTable: string): Sample | null {
	const iface = defaultRouteIface(routeTable);

	if (!iface) {
		return null;
	}

	const line = deviceTable
		.split("\n")
		.find((entry) => entry.trim().startsWith(`${iface}:`));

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

function speedsBetween(
	previous: Sample | null,
	current: Sample | null,
): Speeds {
	let rxRate = 0;
	let txRate = 0;
	// counters of two different interfaces can't be subtracted
	if (previous && current && previous.iface === current.iface) {
		const seconds =
			(current.monotonicTimeUs - previous.monotonicTimeUs) / GLib.USEC_PER_SEC;

		if (seconds > 0) {
			rxRate = Math.max(0, current.rxBytes - previous.rxBytes) / seconds;
			txRate = Math.max(0, current.txBytes - previous.txBytes) / seconds;
		}
	}

	return { upload: txRate, download: rxRate };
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

	const poll = (): Speeds | null => {
		const routeTable = readProcFile("/proc/net/route");
		const deviceTable = readProcFile("/proc/net/dev");

		if (routeTable === null || deviceTable === null) {
			return null;
		}

		const current = readSample(routeTable, deviceTable);
		const rates = speedsBetween(previous, current);
		previous = current;

		return rates;
	};

	const speeds = createPoll<Speeds | null>(
		{ upload: 0, download: 0 },
		parseDuration(interval),
		poll,
	);

	const speedLabel = (direction: keyof Speeds) =>
		speeds.as((current) => {
			if (current === null) {
				return UNREADABLE;
			}

			return formatSpeed(current[direction], unit, prefix);
		});

	return (
		<Gtk.Box class="network-container">
			<Gtk.EventControllerMotion
				onNotifyContainsPointer={(self) => setHovered(self.containsPointer)}
			/>
			<IconLabel
				class="network-upload"
				hovered={hovered}
				icon={icon.upload}
				label={speedLabel("upload")}
				settings={config}
			/>
			<IconLabel
				class="network-download"
				hovered={hovered}
				icon={icon.download}
				label={speedLabel("download")}
				settings={config}
			/>
		</Gtk.Box>
	);
}
