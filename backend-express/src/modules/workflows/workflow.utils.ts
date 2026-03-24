import Jexl from "jexl";

export async function evaluateCondition(condition: string, context: Record<string, unknown>): Promise<boolean> {
  const result = await Jexl.eval(condition, context);
  return Boolean(result);
}

function getNestedValue(source: any, path: string): unknown {
  return path.split(".").reduce((acc, key) => (acc == null ? undefined : acc[key]), source);
}

export function renderTemplateString(template: string, context: Record<string, unknown>): string {
  return template.replace(/\{\{\s*([^}\s]+)\s*\}\}/g, (_match, rawPath) => {
    const value = getNestedValue(context, String(rawPath));
    return value == null ? "" : String(value);
  });
}

export function renderParams(params: Record<string, unknown>, context: Record<string, unknown>) {
  const output: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string") {
      output[key] = renderTemplateString(value, context);
    } else {
      output[key] = value;
    }
  }
  return output;
}

