import type { IconLabelSettings } from "@components/icon-label/types";
import type { PopupConfig } from "@components/popup/types";
import type { Border, Fonts, Spacing, ThemeColors } from "@lib/theme";
import type { ConfigByWidget } from "./widgets/widgetConfigs";

export interface BarLayout {
	left: string[];
	center: string[];
	right: string[];
}

export type BarSlot = keyof BarLayout;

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

export type WidgetsConfig = ConfigByWidget & {
	"*": WidgetStyle & IconLabelSettings & { popup: PopupConfig };
};
