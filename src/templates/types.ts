import type { ScriptOf, TemplateName } from "../schema";

export type TemplateProps<T extends TemplateName> = {
  script: ScriptOf<T>;
  /** Length of the whole Video, including the Call to Action card. */
  totalFrames: number;
};
