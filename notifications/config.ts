import { type Check, easing, oneOf, positiveInt } from "@lib/checks";
import type { Border, Fonts, Palette, Spacing } from "@lib/theme";

const CORNERS = [
	"top-left",
	"top-right",
	"bottom-left",
	"bottom-right",
] as const;

const ALIGNS = ["fill", "start", "center", "end"] as const;

const ENTERS = ["wipe", "slide", "none"] as const;

const UPDATES = ["sweep", "fade", "none"] as const;

export type Corner = (typeof CORNERS)[number];

export type Align = (typeof ALIGNS)[number];

export type Enter = (typeof ENTERS)[number];

export type Update = (typeof UPDATES)[number];

export interface NotifFonts extends Partial<Fonts> {
	sizeApp: number;
	sizeSummary: number;
	sizeBody: number;
	sizeAction?: number;
	weightApp: number;
	weightSummary: number;
	weightBody: number;
	weightAction: number;
}

export interface NotifColors extends Partial<Palette> {
	app?: string;
	summary?: string;
	body?: string;
	divider?: string;
	timer?: string;
	link?: string;
	iconTile?: string;
	imageBorder?: string;
	action?: string;
	actionBackground?: string;
	actionBorder?: string;
	actionHover?: string;
	mainAction?: string;
	mainActionBackground?: string;
	mainActionHover?: string;
	sweep?: string;
}

export interface NotifSpacing extends Partial<Spacing> {
	gap: number;
}

export interface NotifBorder extends Partial<Border> {
	divider: number;
}

export interface NotifShadow {
	x: number;
	y: number;
	blur: number;
	color?: string;
}

export interface NotifIcon {
	size?: number;
	tile: number;
	radius: number;
}

export interface NotifImage {
	width: number;
	height: number;
	radius?: number;
	border: number;
}

export interface NotifActions {
	align: Align;
	alignResident: Align;
	height: number;
	radius?: number;
	border?: number;
}

export interface NotifMotion {
	enter: Enter;
	enterTime: string;
	enterEase: string;
	slideDistance: number;
	update: Update;
	updateTime: string;
	updateEase: string;
}

export interface NotifUrgencyColors {
	background?: string;
	border?: string;
	muted?: string;
	icon?: string;
	iconTile?: string;
	app?: string;
	summary?: string;
	body?: string;
	timer?: string;
}

export interface NotifUrgencyFonts {
	sizeSummary?: number;
	sizeBody?: number;
	weightSummary?: number;
}

export interface NotifUrgency {
	colors: NotifUrgencyColors;
	fonts: NotifUrgencyFonts;
	shadow: Partial<NotifShadow>;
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
	maxChars: number;
	fonts: NotifFonts;
	colors?: NotifColors;
	spacing: NotifSpacing;
	border: NotifBorder;
	shadow: NotifShadow;
	icon: NotifIcon;
	image: NotifImage;
	actions: NotifActions;
	motion: NotifMotion;
	urgency: {
		low: NotifUrgency;
		critical: NotifUrgency;
	};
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
	maxChars: 30,
	fonts: {
		sizeApp: 10,
		sizeSummary: 14,
		sizeBody: 12,
		weightApp: 700,
		weightSummary: 600,
		weightBody: 400,
		weightAction: 700,
	},
	spacing: {
		gap: 8,
	},
	border: {
		divider: 1,
	},
	shadow: {
		x: 4,
		y: 4,
		blur: 0,
	},
	icon: {
		tile: 0,
		radius: 0,
	},
	image: {
		width: 48,
		height: 48,
		border: 1,
	},
	actions: {
		align: "fill",
		alignResident: "fill",
		height: 28,
	},
	motion: {
		enter: "wipe",
		enterTime: "300ms",
		enterEase: "ease-out",
		slideDistance: 28,
		update: "sweep",
		updateTime: "700ms",
		updateEase: "cubic-bezier(0.7, 0, 0.3, 1)",
	},
	urgency: {
		low: { colors: {}, fonts: {}, shadow: {} },
		critical: { colors: {}, fonts: {}, shadow: {} },
	},
};

// nested keys go by their dotted path below notifications
export const checks: Partial<Record<string, Check>> = {
	corner: oneOf(...CORNERS),
	maxVisible: positiveInt,
	"actions.align": oneOf(...ALIGNS),
	"actions.alignResident": oneOf(...ALIGNS),
	"motion.enter": oneOf(...ENTERS),
	"motion.enterEase": easing,
	"motion.update": oneOf(...UPDATES),
	"motion.updateEase": easing,
};
