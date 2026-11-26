import ts from 'typescript';

// The pinned SDK exposes no color-input render hook. Adapt its single shared
// ColorInput at build time, preserving the real onChange callback (selection,
// history, current tool and canvas background). No runtime DOM interception.
export function extendColorInputs(code, id) {
  const modulePath=id.split('?')[0].replaceAll('\\', '/');
  if (!/@excalidraw\/excalidraw\/dist\/(dev|prod)\/index\.js$/.test(modulePath)) return null;
  const source = ts.createSourceFile(id, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const matches = [];
  function visit(node) {
    if (ts.isArrowFunction(node) && ts.isBlock(node.body)) {
      const binding = node.parameters[0]?.name;
      if (binding && ts.isObjectBindingPattern(binding)) {
        const names = new Map(binding.elements.map(e => [(e.propertyName ?? e.name).getText(source), e.name.getText(source)]));
        if (['color', 'onChange', 'label', 'colorPickerType'].every(name => names.has(name))) {
          const statement = node.body.statements.find(s => ts.isReturnStatement(s) && s.expression?.getText(source).includes('color-picker__input-label'));
          if (statement) matches.push({ expression: statement.expression, names });
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  if (matches.length !== 1) throw new Error(`El SDK ha cambiado: se esperaba un ColorInput compartido y se encontraron ${matches.length}. Revisar la integracion de color antes de compilar.`);
  const { expression, names } = matches[0];
  const properties = [...names].filter(([key]) => ['color', 'onChange', 'label', 'colorPickerType'].includes(key)).map(([key, value]) => `${key}:${value}`).join(',');
  const replacement = `__trazoCreateElement(__TrazoColorControl,{${properties}},(${expression.getText(source)}))`;
  return 'import {createElement as __trazoCreateElement} from "react";\nimport {ColorControl as __TrazoColorControl} from "trazo-color-control";\n' + code.slice(0, expression.getStart(source)) + replacement + code.slice(expression.end);
}

export function colorPickerAdapter() {
  return {
    name: 'trazo-color-input',
    enforce: 'pre',
    transform(code, id) {
      const result = extendColorInputs(code, id);
      return result === null ? null : { code: result, map: null };
    },
  };
}
