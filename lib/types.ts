import type { ConfigByWidget } from "@widget/bar/configs";

export interface Palette {
	background: string;
	surface: string;
	border: string;
	muted: string;
	text: string;
	primary: string;
	secondary: string;
	tertiary: string;
}

export interface ThemeColors extends Palette {
	icon?: string;
}

export interface Fonts {
	family: string;
	size: number;
}

export interface Spacing {
	margin: number;
	padding: number;
}

export interface Border {
	width: number;
	radius: number;
}

export interface Theme {
	colors: ThemeColors;
	fonts: Fonts;
	spacing: Spacing;
	border: Border;
}

export interface BarLayout {
	left: string[];
	center: string[];
	right: string[];
}

export interface BarSpacing {
	padding: number;
}

export interface BarColors {
	background: string;
	border?: string;
}

export interface BarConfig {
	enabled: boolean;
	layouts: Record<string, BarLayout>;
	spacing: BarSpacing;
	border: Pick<Border, "width">;
	colors: BarColors;
}

export interface WidgetFonts extends Fonts {
	iconFamily: string;
}

export interface WidgetSpacing extends Spacing {
	paddingX: number;
	gap: number;
}

export interface WidgetStyle {
	colors?: Partial<ThemeColors>;
	fonts?: Partial<WidgetFonts>;
	spacing?: Partial<WidgetSpacing>;
	border?: Partial<Border>;
}

export type LabelVisibility = "always" | "hover";
export type IconPosition = "start" | "end";

export interface IconLabelSettings {
	label: LabelVisibility;
	iconPosition: IconPosition;
}

export type DataUnit = "bytes" | "bits";
export type UnitPrefix = "binary" | "decimal";

export type WidgetsConfig = ConfigByWidget & {
	"*": WidgetStyle & IconLabelSettings;
};

export type Corner = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export interface NotifFonts {
	sizeApp: number;
	sizeSummary: number;
	sizeBody: number;
}

export interface NotifConfig {
	enabled: boolean;
	monitor: string;
	corner: Corner;
	duration: number;
	width: number;
	imageSize: number;
	maxChars: number;
	fonts: NotifFonts;
	colors?: Partial<Palette>;
	spacing?: Partial<Spacing>;
	border?: Partial<Border>;
}

export interface Config {
	version: number;
	theme: Theme;
	bar: BarConfig;
	widgets: WidgetsConfig;
	notifications: NotifConfig;
}
