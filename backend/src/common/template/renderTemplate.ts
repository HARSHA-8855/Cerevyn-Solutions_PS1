type TemplateContext = {
  lead: any;
  event: any;
};

function getByPath(obj: any, path: string): unknown {
  return path.split(".").reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}

export function renderTemplateString(template: string, ctx: TemplateContext): string {
  // Supported placeholders:
  // - {lead.name}, {lead.phone}, {event.payload.toStatus}, etc.
  return template.replace(/\{([^}]+)\}/g, (_, rawPath: string) => {
    const path = String(rawPath).trim();
    const [root, ...rest] = path.split(".");
    if (!root || rest.length === 0) {
      // If the template is malformed, leave it unchanged.
      return `{${path}}`;
    }

    const rootObj = (ctx as any)[root];
    const value = getByPath(rootObj, rest.join("."));
    if (value === undefined || value === null) return "";
    return String(value);
  });
}

export function renderParams(params: Record<string, any>, ctx: TemplateContext): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string") out[key] = renderTemplateString(value, ctx);
    else out[key] = value;
  }
  return out;
}

