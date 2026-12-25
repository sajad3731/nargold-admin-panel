const OPERATION_KEYS = [
  'get',
  'put',
  'post',
  'delete',
  'options',
  'head',
  'patch',
  'trace',
] as const;

interface Parameter {
  name?: string;
  in?: string;
  required?: boolean;
  schema?: Record<string, unknown>;
}

interface Operation {
  parameters?: Parameter[];
}

type PathItem = { parameters?: Parameter[] } & Record<string, Operation | unknown>;

interface OpenAPIDocument {
  paths?: Record<string, PathItem | undefined>;
  [key: string]: unknown;
}

/**
 * Patches the upstream OpenAPI spec before Orval validates it.
 *
 * The backend emits some paths (e.g. `.../items/{item_uuid}/assign`) whose
 * URL template references a path parameter that is never declared in the
 * operation's `parameters`. That fails Orval's spec validation and, even if
 * validation were skipped, would generate a client with a broken URL. Here we
 * add any missing path parameter as a required string at the path-item level.
 */
export default function transformer(spec: OpenAPIDocument): OpenAPIDocument {
  for (const [route, pathItem] of Object.entries(spec.paths ?? {})) {
    if (!pathItem) continue;

    const templated = [...route.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);
    if (templated.length === 0) continue;

    for (const name of templated) {
      const declaredAtPath = (pathItem.parameters ?? []).some(
        (p) => p.name === name && p.in === 'path',
      );
      const declaredAtOperation = OPERATION_KEYS.some((key) => {
        const operation = pathItem[key] as Operation | undefined;
        return (operation?.parameters ?? []).some(
          (p) => p.name === name && p.in === 'path',
        );
      });
      if (declaredAtPath || declaredAtOperation) continue;

      pathItem.parameters = [
        ...(pathItem.parameters ?? []),
        { name, in: 'path', required: true, schema: { type: 'string' } },
      ];
    }
  }

  return spec;
}
