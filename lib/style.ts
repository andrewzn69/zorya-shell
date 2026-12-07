import Gio from "gi://Gio";
import GLib from "gi://GLib";
import type { Config, Theme, WidgetStyle, WidgetsConfig } from "@lib/types";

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

function widgetEntry(
	theme: Theme,
	shared: WidgetStyle,
	own: WidgetStyle,
): string {
	const colors = { ...theme.colors, ...shared.colors, ...own.colors };
	const fonts = { ...theme.fonts, ...shared.fonts, ...own.fonts };
	const spacing = { ...theme.spacing, ...shared.spacing, ...own.spacing };
	const border = { ...theme.border, ...shared.border, ...own.border };
	return sassMap({
		colors: sassMap(colors),
		fonts: sassMap(mapValues(fonts, fontValue)),
		spacing: sassMap(mapValues(spacing, px)),
		border: sassMap(mapValues(border, px)),
	});
}

function widgetsMap(theme: Theme, widgets: WidgetsConfig): string {
	const entries = mapValues(widgets, (own) =>
		widgetEntry(theme, widgets["*"], own),
	);
	return sassMap(entries);
}

function sassVariables(config: Config): Record<string, string> {
	const { theme, bar, widgets, notifications } = config;
	const barColors = { ...theme.colors, ...bar.colors };
	const widgetColors = { ...theme.colors, ...widgets["*"].colors };
	const widgetFonts = { ...theme.fonts, ...widgets["*"].fonts };
	const widgetSpacing = { ...theme.spacing, ...widgets["*"].spacing };
	const widgetBorder = { ...theme.border, ...widgets["*"].border };
	const notifColors = { ...theme.colors, ...notifications.colors };
	const notifSpacing = { ...theme.spacing, ...notifications.spacing };
	const notifBorder = { ...theme.border, ...notifications.border };
	return {
		"$bar-window-bg": barColors.background,
		"$bar-window-border": barColors.border,
		"$bar-window-border-width": px(bar.border.width),
		"$bar-window-padding": px(bar.spacing.padding),
		"$bar-bg": widgetColors.background,
		"$bar-border": widgetColors.border,
		"$bar-text": widgetColors.primary,
		"$bar-workspace-empty": widgetColors.muted,
		"$bar-workspace-occupied": widgetColors.primary,
		"$bar-font-family": `"${widgetFonts.family}"`,
		"$bar-font-size": px(widgetFonts.size),
		"$bar-margin": px(widgetSpacing.margin),
		"$bar-padding": px(widgetSpacing.padding),
		"$bar-padding-large": px(bar.spacing.paddingLarge),
		"$bar-border-width": px(widgetBorder.width),
		"$bar-workspace-spacing": px(bar.spacing.workspaceSpacing),
		"$bar-workspace-size": px(bar.spacing.workspaceSize),
		"$bar-workspace-pill-width": px(bar.spacing.workspacePillWidth),
		$widgets: widgetsMap(theme, widgets),
		"$notif-bg": notifColors.background,
		"$notif-border": notifColors.border,
		"$notif-fg": notifColors.text,
		"$notif-critical": notifColors.primary,
		"$notif-font-size-app": px(notifications.fonts.sizeApp),
		"$notif-font-size-summary": px(notifications.fonts.sizeSummary),
		"$notif-font-size-body": px(notifications.fonts.sizeBody),
		"$notif-margin": px(notifSpacing.margin),
		"$notif-padding": px(notifSpacing.padding),
		"$notif-border-width": px(notifBorder.width),
		"$notif-radius": px(notifBorder.radius),
		"$notif-width": px(notifications.width),
	};
}

export function loadStyle(config: Config): string {
	const styleDir = GLib.getenv("ZORYA_STYLE_DIR") ?? GLib.get_current_dir();

	const variables = Object.entries(sassVariables(config))
		.map(([name, value]) => `${name}: ${value}`)
		.join(", ");
	const entry = `@use "styles/variables" with (${variables});\n@use "style";`;

	const { STDIN_PIPE, STDOUT_PIPE, STDERR_PIPE } = Gio.SubprocessFlags;
	const sass = Gio.Subprocess.new(
		["sass", "--stdin", `--load-path=${styleDir}`],
		STDIN_PIPE | STDOUT_PIPE | STDERR_PIPE,
	);
	const [, css, errors] = sass.communicate_utf8(entry, null);
	if (!sass.get_successful()) {
		throw new Error(`sass failed:\n${errors}`);
	}
	return css;
}
