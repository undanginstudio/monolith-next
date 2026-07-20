import React from "react";
import { WBasic01 } from "./W-BASIC-01";
import { WPremium01 } from "./W-PREMIUM-01";
import { WBasic02 } from "./W-BASIC-02/W-BASIC-02";
import type { Invitation, InvitationDetail, InvitationEvent } from "@/server/schema/invitations";
import { WPremium02 } from "./W-PREMIUM-02";
import { WBasic00 } from "./W-BASIC-00";
import { WBasic03 } from "./W-BASIC-03";

export interface TemplateProps {
  invitation: Invitation;
  invitation_details: InvitationDetail | null;
  invitation_events: InvitationEvent[];
}

export const TEMPLATE_REGISTRY: Record<string, React.ComponentType<TemplateProps>> = {
  "W-BASIC-01": WBasic01,
  "W-PREMIUM-01": WPremium01,
  "W-BASIC-02": WBasic02,
  "W-PREMIUM-02": WPremium02,
  "W-BASIC-00": WBasic00,
  "W-BASIC-03": WBasic03,
};

export function getTemplateComponent(code: string | null | undefined): React.ComponentType<TemplateProps> | null {
  if (code && TEMPLATE_REGISTRY[code]) {
    return TEMPLATE_REGISTRY[code];
  }
  return null;
}
