// Pure mathematical engine for 3D Coordinate Geometry & 2D Graph Plotter

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface OctantInfo {
  name: string;
  signs: string;
  description: string;
}

/**
 * Exact 3D Distance Formula: sqrt((x2 - x1)^2 + (y2 - y1)^2 + (z2 - z1)^2)
 */
export function calculateDistance3D(p1: Point3D, p2: Point3D): number {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const dz = p2.z - p1.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Exact Octant I–VIII (3D) or Quadrant I–IV (2D) classification
 */
export function getRegionInfo(x: number, y: number, z: number, is3D: boolean): OctantInfo {
  if (x === 0 && y === 0 && (!is3D || z === 0)) {
    return {
      name: is3D ? "Origin (0, 0, 0)" : "Origin (0, 0)",
      signs: "(0, 0" + (is3D ? ", 0)" : ")"),
      description: "The central reference point where all coordinate axes intersect.",
    };
  }

  if (!is3D) {
    if (x === 0) return { name: "Y-Axis", signs: "(0, ±)", description: "Lies directly on the vertical Y-axis." };
    if (y === 0) return { name: "X-Axis", signs: "(±, 0)", description: "Lies directly on the horizontal X-axis." };
    if (x > 0 && y > 0) return { name: "Quadrant I", signs: "(+, +)", description: "Both X and Y are positive." };
    if (x < 0 && y > 0) return { name: "Quadrant II", signs: "(−, +)", description: "X is negative and Y is positive." };
    if (x < 0 && y < 0) return { name: "Quadrant III", signs: "(−, −)", description: "Both X and Y are negative." };
    return { name: "Quadrant IV", signs: "(+, −)", description: "X is positive and Y is negative." };
  }

  // 3D Axis or Plane checks
  const zeroCount = (x === 0 ? 1 : 0) + (y === 0 ? 1 : 0) + (z === 0 ? 1 : 0);
  if (zeroCount === 2) {
    if (x !== 0) return { name: "X-Axis", signs: `(${x > 0 ? "+" : "−"}, 0, 0)`, description: "Lies directly on the X-axis." };
    if (y !== 0) return { name: "Y-Axis", signs: `(0, ${y > 0 ? "+" : "−"}, 0)`, description: "Lies directly on the Y-axis." };
    return { name: "Z-Axis", signs: `(0, 0, ${z > 0 ? "+" : "−"})`, description: "Lies directly on the Z-axis." };
  }
  if (zeroCount === 1) {
    if (z === 0) return { name: "XY Plane", signs: `(${x > 0 ? "+" : "−"}, ${y > 0 ? "+" : "−"}, 0)`, description: "Lies flat on the XY coordinate plane (z = 0)." };
    if (y === 0) return { name: "XZ Plane", signs: `(${x > 0 ? "+" : "−"}, 0, ${z > 0 ? "+" : "−"})`, description: "Lies flat on the XZ coordinate plane (y = 0)." };
    return { name: "YZ Plane", signs: `(0, ${y > 0 ? "+" : "−"}, ${z > 0 ? "+" : "−"})`, description: "Lies flat on the YZ coordinate plane (x = 0)." };
  }

  // Standard 8 Octants (I to VIII)
  if (x > 0 && y > 0 && z > 0) return { name: "Octant I", signs: "(+, +, +)", description: "All three coordinates X, Y, and Z are positive." };
  if (x < 0 && y > 0 && z > 0) return { name: "Octant II", signs: "(−, +, +)", description: "X is negative; Y and Z are positive." };
  if (x < 0 && y < 0 && z > 0) return { name: "Octant III", signs: "(−, −, +)", description: "X and Y are negative; Z is positive." };
  if (x > 0 && y < 0 && z > 0) return { name: "Octant IV", signs: "(+, −, +)", description: "X and Z are positive; Y is negative." };
  if (x > 0 && y > 0 && z < 0) return { name: "Octant V", signs: "(+, +, −)", description: "X and Y are positive; Z is negative." };
  if (x < 0 && y > 0 && z < 0) return { name: "Octant VI", signs: "(−, +, −)", description: "X and Z are negative; Y is positive." };
  if (x < 0 && y < 0 && z < 0) return { name: "Octant VII", signs: "(−, −, −)", description: "All three coordinates X, Y, and Z are negative." };
  return { name: "Octant VIII", signs: "(+, −, −)", description: "X is positive; Y and Z are negative." };
}

// ============================================================================
// SAFE RECURSIVE-DESCENT MATH EXPRESSION PARSER (NO eval / NO new Function)
// Supports: +, -, *, /, ^, unary -, implicit multiplication (2x, 3sin(x)),
// parentheses, constants (pi, e), functions (sin, cos, tan, sqrt, abs, log, ln)
// ============================================================================

type TokenType = "NUM" | "ID" | "OP" | "LPAREN" | "RPAREN";
interface Token {
  type: TokenType;
  value: string;
}

const FUNCTIONS = new Set(["sin", "cos", "tan", "sqrt", "abs", "log", "ln"]);

function tokenize(raw: string): Token[] {
  // Strip optional "y =" or "f(x) =" prefix and normalize unicode operators
  const cleaned = raw
    .replace(/^\s*(y|f\s*\(\s*x\s*\))\s*=\s*/i, "")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/π/g, "pi")
    .trim();

  if (!cleaned) throw new Error("Equation is empty.");

  const tokens: Token[] = [];
  let i = 0;

  while (i < cleaned.length) {
    const ch = cleaned[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = "";
      let dotCount = 0;
      while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) {
        if (cleaned[i] === ".") dotCount++;
        numStr += cleaned[i++];
      }
      if (dotCount > 1 || numStr === ".") throw new Error(`Invalid number "${numStr}"`);
      tokens.push({ type: "NUM", value: numStr });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let id = "";
      while (i < cleaned.length && /[a-zA-Z]/.test(cleaned[i])) {
        id += cleaned[i++];
      }
      const lower = id.toLowerCase();
      if (lower === "x" || lower === "pi" || lower === "e" || FUNCTIONS.has(lower)) {
        tokens.push({ type: "ID", value: lower });
      } else {
        throw new Error(`Unknown symbol "${id}"`);
      }
      continue;
    }
    if ("+-*/^".includes(ch)) {
      tokens.push({ type: "OP", value: ch });
      i++;
      continue;
    }
    if (ch === "(") {
      tokens.push({ type: "LPAREN", value: "(" });
      i++;
      continue;
    }
    if (ch === ")") {
      tokens.push({ type: "RPAREN", value: ")" });
      i++;
      continue;
    }
    throw new Error(`Unexpected character "${ch}"`);
  }

  // Insert implicit multiplication tokens: e.g. 2x -> 2*x, 2(x+1) -> 2*(x+1), x sin(x) -> x*sin(x), (x)(x) -> (x)*(x)
  const expanded: Token[] = [];
  for (let k = 0; k < tokens.length; k++) {
    const curr = tokens[k];
    const prev = expanded[expanded.length - 1];
    if (prev) {
      const prevIsValue =
        prev.type === "NUM" ||
        prev.type === "RPAREN" ||
        (prev.type === "ID" && !FUNCTIONS.has(prev.value));
      const currStartsValue = curr.type === "ID" || curr.type === "LPAREN" || curr.type === "NUM";
      if (prevIsValue && currStartsValue) {
        expanded.push({ type: "OP", value: "*" });
      }
    }
    expanded.push(curr);
  }

  return expanded;
}

export function validateExpression(expr: string): { valid: boolean; error?: string } {
  try {
    const res = evaluateExpression(expr, 1);
    if (res.error) return { valid: false, error: res.error };
    return { valid: true };
  } catch (err) {
    return { valid: false, error: err instanceof Error ? err.message : "Invalid equation" };
  }
}

export function evaluateExpression(expr: string, x: number): { value: number | null; error?: string } {
  try {
    const tokens = tokenize(expr);
    let pos = 0;

    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    const parseAddSub = (): number => {
      let left = parseMulDiv();
      while (peek()?.type === "OP" && (peek().value === "+" || peek().value === "-")) {
        const op = consume().value;
        const right = parseMulDiv();
        left = op === "+" ? left + right : left - right;
      }
      return left;
    };

    const parseMulDiv = (): number => {
      let left = parseUnary();
      while (peek()?.type === "OP" && (peek().value === "*" || peek().value === "/")) {
        const op = consume().value;
        const right = parseUnary();
        left = op === "*" ? left * right : left / right;
      }
      return left;
    };

    const parseUnary = (): number => {
      if (peek()?.type === "OP" && (peek().value === "+" || peek().value === "-")) {
        const op = consume().value;
        const val = parseUnary();
        return op === "-" ? -val : val;
      }
      return parsePower();
    };

    const parsePower = (): number => {
      const base = parsePrimary();
      if (peek()?.type === "OP" && peek().value === "^") {
        consume();
        const exp = parseUnary();
        return Math.pow(base, exp);
      }
      return base;
    };

    const parsePrimary = (): number => {
      const tok = peek();
      if (!tok) throw new Error("Unexpected end of equation.");

      if (tok.type === "NUM") {
        consume();
        return Number(tok.value);
      }

      if (tok.type === "ID") {
        consume();
        if (tok.value === "x") return x;
        if (tok.value === "pi") return Math.PI;
        if (tok.value === "e") return Math.E;

        if (FUNCTIONS.has(tok.value)) {
          if (peek()?.type !== "LPAREN") {
            throw new Error(`Expected "(" after ${tok.value}`);
          }
          consume(); // '('
          const arg = parseAddSub();
          if (peek()?.type !== "RPAREN") {
            throw new Error(`Missing ")" after ${tok.value}(...)`);
          }
          consume(); // ')'

          switch (tok.value) {
            case "sin":
              return Math.sin(arg);
            case "cos":
              return Math.cos(arg);
            case "tan":
              return Math.tan(arg);
            case "sqrt":
              return arg < 0 ? NaN : Math.sqrt(arg);
            case "abs":
              return Math.abs(arg);
            case "log":
              return arg <= 0 ? NaN : Math.log10(arg);
            case "ln":
              return arg <= 0 ? NaN : Math.log(arg);
          }
        }
      }

      if (tok.type === "LPAREN") {
        consume();
        const val = parseAddSub();
        if (peek()?.type !== "RPAREN") throw new Error('Missing closing ")"');
        consume();
        return val;
      }

      throw new Error(`Unexpected token "${tok.value}"`);
    };

    const result = parseAddSub();
    if (pos < tokens.length) {
      throw new Error(`Unexpected token "${tokens[pos].value}"`);
    }

    if (!Number.isFinite(result)) {
      return { value: null };
    }
    return { value: result };
  } catch (err) {
    return {
      value: null,
      error: err instanceof Error ? err.message : "Invalid equation",
    };
  }
}

/**
 * Find approximate x-intercepts (roots) in [xMin, xMax] using sign-change + bisection
 */
export function findRootsInRange(expr: string, xMin: number, xMax: number): number[] {
  const roots: number[] = [];
  const steps = 200;
  const dx = (xMax - xMin) / steps;

  let prevX = xMin;
  let prevY = evaluateExpression(expr, prevX).value;

  for (let i = 1; i <= steps; i++) {
    const currX = xMin + i * dx;
    const currY = evaluateExpression(expr, currX).value;

    if (prevY !== null && currY !== null) {
      // Avoid vertical asymptotes (large jumps)
      if (Math.abs(currY - prevY) < 20) {
        if (Math.abs(currY) < 1e-6) {
          roots.push(Number(currX.toFixed(2)));
        } else if ((prevY < 0 && currY > 0) || (prevY > 0 && currY < 0)) {
          // Bisection refinement
          let lo = prevX;
          let hi = currX;
          let fLo = prevY;
          for (let b = 0; b < 14; b++) {
            const mid = (lo + hi) / 2;
            const fMid = evaluateExpression(expr, mid).value;
            if (fMid === null) break;
            if ((fLo < 0 && fMid < 0) || (fLo > 0 && fMid > 0)) {
              lo = mid;
              fLo = fMid;
            } else {
              hi = mid;
            }
          }
          const root = Number(((lo + hi) / 2).toFixed(2));
          if (roots.length === 0 || Math.abs(roots[roots.length - 1] - root) > 0.08) {
            roots.push(root);
          }
        }
      }
    }
    prevX = currX;
    prevY = currY;
  }

  return roots.slice(0, 6);
}
