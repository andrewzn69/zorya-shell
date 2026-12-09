import { type Check, oneOf, positiveInt } from "@lib/checks";
import type { Border, Fonts, Palette, Spacing } from "@lib/theme";

const CORNERS = [
	"top-left",
	"top-right",
	"bottom-left",
	"bottom-right",
] as const;

export type Corner = (typeof CORNERS)[number];

export interface NotifFonts extends Partial<Fonts> {
	sizeApp: number;
	sizeSummary: number;
	sizeBody: number;
}

export interface NotifSpacing extends Partial<Spacing> {
	gap: number;
}

export interface NotifTimeouts {
	plain: string;
	image: string;
	actions: string;
	reply: string;
	progress: string;
}

export interface NotifConfig {
	enabled: boolean;
	monitor: string;
	corner: Corner;
	timeouts: NotifTimeouts;
	maxVisible: number;
	width: number;
	imageSize: number;
	maxChars: number;
	fonts: NotifFonts;
	colors?: Partial<Palette>;
	spacing: NotifSpacing;
	border?: Partial<Border>;
}

export const defaults: NotifConfig = {
	enabled: true,
	monitor: "",
	corner: "top-right",
	timeouts: {
		plain: "6s",
		image: "8s",
		actions: "10s",
		reply: "15s",
		progress: "5s",
	},
	maxVisible: 4,
	width: 240,
	imageSize: 48,
	maxChars: 30,
	fonts: {
		sizeApp: 10,
		sizeSummary: 14,
		sizeBody: 12,
	},
	spacing: {
		gap: 8,
	},
};

export const checks: Partial<Record<keyof NotifConfig, Check>> = {
	corner: oneOf(...CORNERS),
	maxVisible: positiveInt,
	imageSize: positiveInt,
};
