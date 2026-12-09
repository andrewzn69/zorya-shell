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
