import Gio from "gi://Gio";
import GLib from "gi://GLib";
import type { WidgetStyle, WidgetsConfig } from "@bar/types";
import type { Registry } from "@bar/widgets/registry";
import type { Config } from "@lib/config";
import type { Theme, ThemeColors } from "@lib/theme";
import type { NotifConfig } from "@notifications/config";

interface StyleGroups {
	colors: ThemeColors;
	fonts: Record<string, string | number>;
	spacing: Record<string, number>;
	border: Record<string, number>;
}

const px = (v: number) => `${v}px`;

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

function styleEntry({ colors, fonts, spacing, border }: StyleGroups): string {
	return sassMap({
		colors: sassMap({ ...colors, icon: colors.icon ?? colors.primary }),
		fonts: sassMap(mapValues(fonts, fontValue)),
		spacing: sassMap(mapValues(spacing, px)),
		border: sassMap(mapValues(border, px)),
	});
}

function widgetEntry(
	theme: Theme,
	shared: WidgetStyle,
	own: WidgetStyle,
): string {
	return styleEntry({
		colors: { ...theme.colors, ...shared.colors, ...own.colors },
		fonts: { ...theme.fonts, ...shared.fonts, ...own.fonts },
		spacing: { ...theme.spacing, ...shared.spacing, ...own.spacing },
		border: { ...theme.border, ...shared.border, ...own.border },
	});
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

function notificationsMap(theme: Theme, notifications: NotifConfig): string {
	return styleEntry({
		colors: { ...theme.colors, ...notifications.colors },
		fonts: { ...theme.fonts, ...notifications.fonts },
		spacing: { ...theme.spacing, ...notifications.spacing },
		border: { ...theme.border, ...notifications.border },
	});
}

function sassVariables(
	config: Config,
	registry: Registry,
): Record<string, string> {
	const { theme, bar, widgets, notifications } = config;
	const barColors = { ...theme.colors, ...bar.colors };
	return {
		"$bar-window-bg": barColors.background,
		"$bar-window-border": barColors.border,
		"$bar-window-border-width": px(bar.border.width),
		"$bar-window-padding": px(bar.spacing.padding),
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
