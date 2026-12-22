import Gio from "gi://Gio?version=2.0";
import GLib from "gi://GLib";
import type { BarConfig, WidgetsConfig } from "@bar/types";
import type { Registry } from "@bar/widgets/registry";
import { sharedChecks } from "@bar/widgets/shared";
import { type Checks, checksUnder } from "@lib/checks";
import type { Theme } from "@lib/theme";
import { isDuration } from "@lib/units";
import {
	type NotifConfig,
	checks as notifChecks,
	defaults as notifDefaults,
} from "@notifications/config";
import { parse } from "smol-toml";
import defaultsFile from "../defaults.toml?file";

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

// keys that fail a check are left out with a warning
function validOverrides(
	base: unknown,
	override: unknown,
	checks: Checks,
	path: string,
): unknown {
	if (override === undefined || override === null) {
		return undefined;
	}

	// a key without a default has no type to check against
	if (base === undefined) {
		return override;
	}

	// a duration default means its key takes only durations
	if (isDuration(base) && !isDuration(override)) {
		console.warn(
			`zorya: ${path} should be a duration like 500ms or 2s, not ${JSON.stringify(override)}, using default`,
		);
		return undefined;
	}

	if (typeName(base) !== typeName(override)) {
		console.warn(
			`zorya: ${path} should be ${typeName(base)}, not ${typeName(override)}, using default`,
		);
		return undefined;
	}

	const expected = checks[path]?.(override);
	if (expected) {
		console.warn(
			`zorya: ${path} should be ${expected}, not ${JSON.stringify(override)}, using default`,
		);

		return undefined;
	}

	if (!(isPlainObject(base) && isPlainObject(override))) {
		return override;
	}

	const valid: Record<string, unknown> = {};
	for (const key of Object.keys(override)) {
		const value = validOverrides(
			base[key],
			override[key],
			checks,
			`${path}.${key}`,
		);

		if (value !== undefined) {
			valid[key] = value;
		}
	}

	return valid;
}

// arrays replace a default instead of merging into it
function merge<T>(base: T, override: unknown): T {
	if (override === undefined) {
		return base;
	}

	if (!(isPlainObject(base) && isPlainObject(override))) {
		return override as T;
	}

	const result: Record<string, unknown> = { ...base };
	for (const key of Object.keys(override)) {
		result[key] = merge(result[key], override[key]);
	}

	return result as T;
}

function deepMerge<T>(
	base: T,
	override: unknown,
	checks: Checks,
	path = "config",
): T {
	return merge(base, validOverrides(base, override, checks, path));
}

function readToml(file: Gio.File): unknown {
	// failed load throws GLib.Error instead of returning false
	const [, contents] = file.load_contents(null);
	return parse(new TextDecoder().decode(contents), {
		unsafeKeyBehaviour: "throw",
	});
}

interface FileDefaults extends Omit<Config, "widgets" | "notifications"> {
	widgets: Pick<WidgetsConfig, "*">;
}

const fileDefaults = readToml(defaultsFile) as FileDefaults;

function buildDefaults(registry: Registry): Config {
	const shared = fileDefaults.widgets["*"];
	const widgets: Record<string, unknown> = { "*": shared };

	for (const [name, { defaults }] of Object.entries(registry)) {
		// widget's own defaults win over shared ones
		widgets[name] = deepMerge(shared, defaults, {}, `config.widgets.${name}`);
	}

	return {
		...fileDefaults,
		notifications: notifDefaults,
		widgets: widgets as WidgetsConfig,
	};
}

function checksByPath(registry: Registry): Checks {
	const byPath: Checks = {
		...checksUnder("config.widgets.*", sharedChecks),
		...checksUnder("config.notifications", notifChecks),
	};

	for (const [name, { checks }] of Object.entries(registry)) {
		Object.assign(
			byPath,
			checksUnder(`config.widgets.${name}`, { ...sharedChecks, ...checks }),
		);
	}

	return byPath;
}

function readUserConfig(): unknown {
	const path = GLib.build_filenamev([
		GLib.get_user_config_dir(),
		"zorya",
		"config.toml",
	]);
	const file = Gio.File.new_for_path(path);
	if (!file.query_exists(null)) {
		return {};
	}
	try {
		return readToml(file);
	} catch (e) {
		console.error(`zorya: cannot load config at ${path}, using defaults:`, e);
		return {};
	}
}

export interface Config {
	version: number;
	theme: Theme;
	bar: BarConfig;
	widgets: WidgetsConfig;
	notifications: NotifConfig;
}

export function loadConfig(registry: Registry): Config {
	const checks = checksByPath(registry);
	const defaults = buildDefaults(registry);
	const user = readUserConfig();

	if (!(isPlainObject(user) && isPlainObject(user.widgets))) {
		return deepMerge(defaults, user, checks);
	}

	// shared block overrides widget's defaults, widget's own block overrides both
	const { "*": userShared, ...userOwn } = user.widgets;
	// checking once keeps a bad value from warning once per widget
	const shared = validOverrides(
		defaults.widgets["*"],
		userShared,
		checks,
		"config.widgets.*",
	);
	const sharedPerWidget = Object.fromEntries(
		Object.keys(defaults.widgets).map((name) => [name, shared]),
	);
	const withShared = merge(defaults, { widgets: sharedPerWidget });

	return deepMerge(withShared, { ...user, widgets: userOwn }, checks);
}
