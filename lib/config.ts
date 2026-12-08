import Gio from "gi://Gio?version=2.0";
import GLib from "gi://GLib";
import { type Check, oneOf } from "@lib/checks";
import type { Config, IconLabelSettings, WidgetsConfig } from "@lib/types";
import { isDuration } from "@lib/units";
import type { Registry } from "@widget/bar/registry";
import { parse } from "smol-toml";
import defaultsFile from "../defaults.toml?file";

const labelChecks: Record<keyof IconLabelSettings, Check> = {
	label: oneOf("always", "hover"),
	iconPosition: oneOf("start", "end"),
};

function isPlainObject(x: unknown): x is Record<string, unknown> {
	return typeof x === "object" && x !== null && !Array.isArray(x);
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
function deepMerge<T>(
	base: T,
	override: unknown,
	checks: Partial<Record<string, Check>>,
	path = "config",
): T {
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

	const expected = checks[path]?.(override);
	if (expected) {
		console.warn(
			`zorya: ${path} should be ${expected}, not ${JSON.stringify(override)}, using default`,
		);

		return base;
	}

	if (!(isPlainObject(base) && isPlainObject(override))) {
		return override as T;
	}

	const result: Record<string, unknown> = { ...base };
	for (const key of Object.keys(override)) {
		result[key] = deepMerge(
			result[key],
			override[key],
			checks,
			`${path}.${key}`,
		);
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

function checksByPath(registry: Registry): Partial<Record<string, Check>> {
	const byPath: Partial<Record<string, Check>> = {};
	const add = (name: string, block: Partial<Record<string, Check>>) => {
		for (const [key, check] of Object.entries(block)) {
			byPath[`config.widgets.${name}.${key}`] = check;
		}
	};

	add("*", labelChecks);
	for (const [name, { checks }] of Object.entries(registry)) {
		add(name, checks);
	}

	return byPath;
}

function mergeUserConfig(
	defaults: Config,
	checks: Partial<Record<string, Check>>,
): Config {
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
		return deepMerge(defaults, readToml(file), checks);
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
	const defaults = buildDefaults(registry);
	const checks = checksByPath(registry);
	return fillLabelSettings(mergeUserConfig(defaults, checks));
}
