import Gio from "gi://Gio?version=2.0";
import GLib from "gi://GLib";
import type { Config, WidgetsConfig } from "@lib/types";
import { isDuration } from "@lib/units";
import type { Registry } from "@widget/bar/registry";
import { parse } from "smol-toml";
import defaultsFile from "../defaults.toml?file";

const ALLOWED_VALUES = new Map<string, readonly string[]>([
	["config.widgets.*.label", ["always", "hover"]],
	["config.widgets.*.iconPosition", ["start", "end"]],
	["config.widgets.ram.format", ["bytes", "percent"]],
	["config.widgets.ram.show", ["used", "available"]],
	["config.widgets.disk.format", ["bytes", "percent"]],
	["config.widgets.disk.show", ["free", "used"]],
	["config.widgets.network.unit", ["bytes", "bits"]],
	["config.widgets.network.prefix", ["binary", "decimal"]],
]);

const DATE_FORMATS = new Set(["config.widgets.clock.format"]);

function isPlainObject(x: unknown): x is Record<string, unknown> {
	return typeof x === "object" && x !== null && !Array.isArray(x);
}

function isDateFormat(value: unknown): value is string {
	return (
		typeof value === "string" &&
		typeof GLib.DateTime.new_now_local()?.format(value) === "string"
	);
}

function typeName(value: unknown): string {
	if (Array.isArray(value)) {
		return "array";
	}
	if (value instanceof Date) {
		return "date";
	}
	// inf and nan parse as numbers but no setting takes them
	if (typeof value === "number" && !Number.isFinite(value)) {
		return String(value);
	}
	return typeof value;
}

// arrays replace a default instead of merging into it
function deepMerge<T>(base: T, override: unknown, path = "config"): T {
	if (override === undefined || override === null) {
		return base;
	}

	// a key without a default has no type to check against
	if (base === undefined) {
		return override as T;
	}

	// a duration default means its key takes only durations
	if (isDuration(base) && !isDuration(override)) {
		console.warn(
			`zorya: ${path} should be a duration like 500ms or 2s, not ${JSON.stringify(override)}, using default`,
		);
		return base;
	}

	if (typeName(base) !== typeName(override)) {
		console.warn(
			`zorya: ${path} should be ${typeName(base)}, not ${typeName(override)}, using default`,
		);
		return base;
	}

	const allowed = ALLOWED_VALUES.get(path);
	if (allowed && !allowed.includes(override as string)) {
		console.warn(
			`zorya: ${path} should be one of ${allowed.join(", ")}, not ${JSON.stringify(override)}, using default`,
		);
		return base;
	}

	if (DATE_FORMATS.has(path) && !isDateFormat(override)) {
		console.warn(
			`zorya: ${path} should be a GLib date format like %H:%M, not ${JSON.stringify(override)}, using default`,
		);
		return base;
	}

	if (!(isPlainObject(base) && isPlainObject(override))) {
		return override as T;
	}

	const result: Record<string, unknown> = { ...base };
	for (const key of Object.keys(override)) {
		result[key] = deepMerge(result[key], override[key], `${path}.${key}`);
	}
	return result as T;
}

function readToml(file: Gio.File): unknown {
	// failed load throws GLib.Error instead of returning false
	const [, contents] = file.load_contents(null);
	return parse(new TextDecoder().decode(contents), {
		unsafeKeyBehaviour: "throw",
	});
}

interface FileDefaults extends Omit<Config, "widgets"> {
	widgets: Pick<WidgetsConfig, "*">;
}

const fileDefaults = readToml(defaultsFile) as FileDefaults;

function buildDefaults(registry: Registry): Config {
	const widgets: Record<string, unknown> = { "*": fileDefaults.widgets["*"] };

	for (const [name, { defaults }] of Object.entries(registry)) {
		widgets[name] = defaults;
	}

	return { ...fileDefaults, widgets: widgets as WidgetsConfig };
}

function mergeUserConfig(defaults: Config): Config {
	const path = GLib.build_filenamev([
		GLib.get_user_config_dir(),
		"zorya",
		"config.toml",
	]);
	const file = Gio.File.new_for_path(path);
	if (!file.query_exists(null)) {
		return defaults;
	}
	try {
		return deepMerge(defaults, readToml(file));
	} catch (e) {
		console.error(`zorya: cannot load config at ${path}, using defaults:`, e);
		return defaults;
	}
}

function fillLabelSettings(loaded: Config): Config {
	const { label, iconPosition } = loaded.widgets["*"];
	const widgets: WidgetsConfig = { ...loaded.widgets };
	for (const name of Object.keys(widgets)) {
		widgets[name] = { label, iconPosition, ...widgets[name] };
	}
	return { ...loaded, widgets };
}

export function loadConfig(registry: Registry): Config {
	return fillLabelSettings(mergeUserConfig(buildDefaults(registry)));
}
