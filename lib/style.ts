import Gio from "gi://Gio";
import GLib from "gi://GLib";
import type { WidgetStyle, WidgetsConfig } from "@bar/types";
import type { Registry } from "@bar/widgets/registry";
import type { Config } from "@lib/config";
import type { Theme, ThemeColors } from "@lib/theme";
import { parseDuration } from "@lib/units";
import type {
	NotifConfig,
	NotifShadow,
	NotifUrgency,
} from "@notifications/config";

// sass reads text as a color only while it's unquoted
const COLOR_TABLE = "colors";

// css strings can't hold these raw, hex escapes end at their space
const ESCAPES: Record<string, string> = {
	'"': '\\"',
	"\\": "\\\\",
	"\n": "\\a ",
	"\r": "\\d ",
	"\f": "\\c ",
	"#": "\\#",
};

const ESCAPED = /["\\\n\r\f#]/gu;

// toml dates are objects too but convert as text
function isTable(value: unknown): value is Record<string, unknown> {
	return (
		typeof value === "object" &&
		value !== null &&
		!Array.isArray(value) &&
		!(value instanceof Date)
	);
}

function quote(text: string): string {
	return `"${text.replace(ESCAPED, (char) => ESCAPES[char])}"`;
}

function tableToSass(
	table: Record<string, unknown>,
	isColorTable = false,
): string {
	const pairs = Object.entries(table).map(
		([key, value]) => `${quote(key)}: ${toSass(value, key, isColorTable)}`,
	);

	return `(${pairs.join(", ")})`;
}

// key tells a colors table apart from other tables
function toSass(value: unknown, key: string, isColor: boolean): string {
	if (isTable(value)) {
		return tableToSass(value, key === COLOR_TABLE);
	}

	if (Array.isArray(value)) {
		const items = value.map((item) => toSass(item, key, isColor));
		return `[${items.join(", ")}]`;
	}

	if (typeof value === "number" || typeof value === "boolean") {
		return String(value);
	}

	const text = String(value);
	return isColor ? text : quote(text);
}

interface StyleGroups {
	colors: ThemeColors;
	fonts: Record<string, string | number>;
	spacing: Record<string, number>;
	border: Record<string, number>;
}

const px = (v: number) => `${v}px`;

// css durations take only s and ms
const ms = (duration: string) => `${parseDuration(duration)}ms`;

function mapValues<T>(
	record: Record<string, T>,
	format: (value: T) => string,
): Record<string, string> {
	return Object.fromEntries(
		Object.entries(record).map(([key, value]) => [key, format(value)]),
	);
}

function sassMap(values: Record<string, string>): string {
	const pairs = Object.entries(values).map(
		([key, value]) => `"${key}": ${value}`,
	);
	return `(${pairs.join(", ")})`;
}

function fontValue(value: string | number): string {
	if (typeof value === "number") {
		return px(value);
	}
	return `"${value}"`;
}

function styleGroups({
	colors,
	fonts,
	spacing,
	border,
}: StyleGroups): Record<string, string> {
	return {
		colors: sassMap({ ...colors, icon: colors.icon ?? colors.primary }),
		fonts: sassMap(mapValues(fonts, fontValue)),
		spacing: sassMap(mapValues(spacing, px)),
		border: sassMap(mapValues(border, px)),
	};
}

function widgetEntry(
	theme: Theme,
	shared: WidgetStyle,
	own: WidgetStyle,
): string {
	return sassMap(
		styleGroups({
			colors: { ...theme.colors, ...shared.colors, ...own.colors },
			fonts: { ...theme.fonts, ...shared.fonts, ...own.fonts },
			spacing: { ...theme.spacing, ...shared.spacing, ...own.spacing },
			border: { ...theme.border, ...shared.border, ...own.border },
		}),
	);
}

function widgetsMap(
	theme: Theme,
	widgets: WidgetsConfig,
	registry: Registry,
): string {
	const registered = Object.entries(widgets).filter(([name]) =>
		Object.hasOwn(registry, name),
	);
	const entries = mapValues(Object.fromEntries(registered), (own) =>
		widgetEntry(theme, widgets["*"], own),
	);
	return sassMap(entries);
}

function shadowMap({ color, ...offsets }: Partial<NotifShadow>): string {
	const values = mapValues(offsets, px);
	// unset color falls back in stylesheet
	if (color !== undefined) {
		values.color = color;
	}
	return sassMap(values);
}

function urgencyMap({ colors, fonts, shadow }: NotifUrgency): string {
	const { weightSummary, ...sizes } = fonts;
	const weights: Record<string, string> = {};
	if (weightSummary !== undefined) {
		weights.summary = String(weightSummary);
	}
	return sassMap({
		colors: sassMap({ ...colors }),
		fonts: sassMap(mapValues(sizes, px)),
		weights: sassMap(weights),
		shadow: shadowMap(shadow),
	});
}

function notificationsMap(theme: Theme, notifications: NotifConfig): string {
	const { weightApp, weightSummary, weightBody, weightAction, ...sizes } =
		notifications.fonts;
	// alignment is applied in widgets, not in stylesheet
	const { align, alignResident, ...buttons } = notifications.actions;
	const { enterTime, updateTime, slideDistance, ...motion } =
		notifications.motion;
	const groups = styleGroups({
		colors: { ...theme.colors, ...notifications.colors },
		fonts: { ...theme.fonts, ...sizes },
		spacing: { ...theme.spacing, ...notifications.spacing },
		border: { ...theme.border, ...notifications.border },
	});
	return sassMap({
		...groups,
		// weights take no unit, unlike font sizes
		weights: sassMap({
			app: String(weightApp),
			summary: String(weightSummary),
			body: String(weightBody),
			action: String(weightAction),
		}),
		shadow: shadowMap(notifications.shadow),
		icon: sassMap(mapValues({ ...notifications.icon }, px)),
		image: sassMap(mapValues({ ...notifications.image }, px)),
		actions: sassMap(mapValues(buttons, px)),
		motion: sassMap({
			...motion,
			enterTime: ms(enterTime),
			updateTime: ms(updateTime),
			slideDistance: px(slideDistance),
		}),
		urgency: sassMap({
			low: urgencyMap(notifications.urgency.low),
			critical: urgencyMap(notifications.urgency.critical),
		}),
	});
}

function sassVariables(
	config: Config,
	registry: Registry,
): Record<string, string> {
	const { theme, widgets, notifications } = config;
	return {
		$config: tableToSass({ ...config }),
		$widgets: widgetsMap(theme, widgets, registry),
		$notifications: notificationsMap(theme, notifications),
	};
}

export function loadStyle(config: Config, registry: Registry): string {
	const styleDir = GLib.getenv("ZORYA_STYLE_DIR") ?? GLib.get_current_dir();

	const variables = Object.entries(sassVariables(config, registry))
		.map(([name, value]) => `${name}: ${value}`)
		.join(", ");
	const widgetUses = Object.keys(registry).map(
		(name) => `@use "bar/widgets/${name}/${name}";`,
	);
	const entry = [
		`@use "lib/variables" with (${variables});`,
		`@use "style";`,
		...widgetUses,
	].join("\n");

	const { STDIN_PIPE, STDOUT_PIPE, STDERR_PIPE } = Gio.SubprocessFlags;
	const sass = Gio.Subprocess.new(
		["sass", "--stdin", `--load-path=${styleDir}`],
		STDIN_PIPE | STDOUT_PIPE | STDERR_PIPE,
	);
	const [, css, errors] = sass.communicate_utf8(entry, null);
	if (!sass.get_successful()) {
		throw new Error(`sass failed:\n${errors}`);
	}
	if (css === null) {
		throw new Error("sass stdout isn't piped");
	}
	return css;
}
