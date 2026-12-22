import Gio from "gi://Gio?version=2.0";
import GLib from "gi://GLib";
import type { BarConfig, WidgetsConfig } from "@bar/types";
import type { Registry } from "@bar/widgets/registry";
import type { IconLabelSettings } from "@components/icon-label/types";
import { type Check, nonNegativeInt, oneOf, positiveInt } from "@lib/checks";
import type { Theme } from "@lib/theme";
import { isDuration } from "@lib/units";
import {
	type NotifConfig,
	checks as notifChecks,
	defaults as notifDefaults,
} from "@notifications/config";
import { parse } from "smol-toml";
import defaultsFile from "../defaults.toml?file";

const labelChecks: Record<keyof IconLabelSettings, Check> = {
	label: oneOf("always", "hover"),
	iconPosition: oneOf("start", "end"),
};

const popupChecks: Partial<Record<string, Check>> = {
	"popup.width": positiveInt,
	"popup.offset": nonNegativeInt,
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

interface FileDefaults extends Omit<Config, "widgets" | "notifications"> {
	widgets: Pick<WidgetsConfig, "*">;
}

const fileDefaults = readToml(defaultsFile) as FileDefaults;

function buildDefaults(registry: Registry, shared: WidgetsConfig["*"]): Config {
	const { label, iconPosition, popup } = shared;
	const widgets: Record<string, unknown> = { "*": shared };

	for (const [name, { defaults }] of Object.entries(registry)) {
		const own: Record<string, unknown> = { ...defaults, label, iconPosition };

		// only widgets with a popup list one in their defaults
		if (isPlainObject(own.popup)) {
			own.popup = { ...own.popup, ...popup };
		}

		widgets[name] = own;
	}

	return {
		...fileDefaults,
		notifications: notifDefaults,
		widgets: widgets as WidgetsConfig,
	};
}

function checksByPath(registry: Registry): Partial<Record<string, Check>> {
	const byPath: Partial<Record<string, Check>> = {};

	const add = (prefix: string, block: Partial<Record<string, Check>>) => {
		for (const [key, check] of Object.entries(block)) {
			byPath[`${prefix}.${key}`] = check;
		}
	};

	add("config.widgets.*", { ...labelChecks, ...popupChecks });

	for (const [name, { checks, defaults }] of Object.entries(registry)) {
		add(`config.widgets.${name}`, { ...labelChecks, ...checks });

		if ("popup" in defaults) {
			add(`config.widgets.${name}`, popupChecks);
		}
	}

	add("config.notifications", notifChecks);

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
	const user = readUserConfig();

	if (!(isPlainObject(user) && isPlainObject(user.widgets))) {
		return deepMerge(
			buildDefaults(registry, fileDefaults.widgets["*"]),
			user,
			checks,
		);
	}

	// shared block merges first, its label settings become each widget's defaults
	const { "*": userShared, ...userOwn } = user.widgets;
	const shared = deepMerge(
		fileDefaults.widgets["*"],
		userShared,
		checks,
		"config.widgets.*",
	);
	const defaults = buildDefaults(registry, shared);
	return deepMerge(defaults, { ...user, widgets: userOwn }, checks);
}
