import { type Check, oneOf } from "@lib/checks";
import type { IconLabelSettings } from "./types";

export const checks: Record<keyof IconLabelSettings, Check> = {
	label: oneOf("always", "hover"),
	iconPosition: oneOf("start", "end"),
};
