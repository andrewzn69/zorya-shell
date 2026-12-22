import { type Check, nonNegativeInt, positiveInt } from "@lib/checks";
import type { PopupConfig } from "./types";

export const checks: Partial<Record<keyof PopupConfig, Check>> = {
	width: positiveInt,
	offset: nonNegativeInt,
};
