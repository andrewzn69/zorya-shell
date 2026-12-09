import type { Check } from "@lib/checks";
import type { Border, Palette, Spacing } from "@lib/theme";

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

export const defaults: NotifConfig = {
	enabled: true,
	monitor: "",
	corner: "top-right",
	duration: 5000,
	width: 240,
	imageSize: 64,
	maxChars: 30,
	fonts: {
		sizeApp: 10,
		sizeSummary: 14,
		sizeBody: 12,
	},
};

export const checks: Partial<Record<keyof NotifConfig, Check>> = {};
