import { checks as iconLabelChecks } from "@components/icon-label/config";
import { checks as popupChecks } from "@components/popup/config";
import { type Checks, checksUnder } from "@lib/checks";

export const sharedChecks: Checks = {
	...iconLabelChecks,
	...checksUnder("popup", popupChecks),
};
