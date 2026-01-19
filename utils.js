export function extractVariables(data) {
    const vars = data?.variables || {};
    return { ...vars };
}
