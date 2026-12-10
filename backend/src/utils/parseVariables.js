// Extracts all {{variable_name}} patterns into a unique array
export const extractVariables = (text) => {
  if(!text) return [];
  const regex = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;
  const matches = new Set();
  let match;

  while((match === regex.exec(text)) !== null){
    matches.add(match[1]); // match[1] is the variable name inside {{ }}
  }

  return Array.from(matches);
}

// Replaces {{variable}} placeholders with user test inputs for live prompt generation
export const fillTemplate = (template, variablesMap) => {
  if (!template) return '';
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key) => {
    return variablesMap[key] !== undefined && variablesMap[key] !== ''
      ? variablesMap[key]
      : `{{${key}}}`;
  });
};