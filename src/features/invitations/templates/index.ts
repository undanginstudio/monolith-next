import React from "react";
import type { InvitationTree } from "../services/invitation.service";
import { WBasic01 } from "./W-BASIC-01";

export interface TemplateProps {
  data: InvitationTree;
}

/**
 * Dynamic Template Registry
 * Maps the template_code from DB to the actual React component.
 * Ensures the Guest Page can dynamically select the correct visual shell.
 */
export const TEMPLATE_REGISTRY: Record<string, React.FC<TemplateProps>> = {
  "W-BASIC-01": WBasic01 as React.FC<TemplateProps>,
  // Add more templates here as they are built
};

export function getTemplateComponent(code: string | null | undefined): React.FC<TemplateProps> {
  if (code && TEMPLATE_REGISTRY[code]) {
    return TEMPLATE_REGISTRY[code];
  }
  // Fallback to default template if undefined or invalid
  return WBasic01 as React.FC<TemplateProps>;
}
