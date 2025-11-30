import { describe, expect, it } from "vitest";
import { executeCode, validateCode } from "./codeExecution";

describe("Code Execution", () => {
  describe("validateCode", () => {
    it("should validate correct Python code", () => {
      const result = validateCode("print('hello')", "python");
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it("should validate correct JavaScript code", () => {
      const result = validateCode("console.log('hello')", "javascript");
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it("should reject empty code", () => {
      const result = validateCode("", "python");
      expect(result.valid).toBe(false);
      expect(result.error).toBe("Code cannot be empty");
    });

    it("should reject unsupported language", () => {
      const result = validateCode("print('hello')", "ruby");
      expect(result.valid).toBe(false);
      expect(result.error).toContain("Unsupported language");
    });

    it("should reject code that is too long", () => {
      const longCode = "x = 1\n".repeat(10000);
      const result = validateCode(longCode, "python");
      expect(result.valid).toBe(false);
      expect(result.error).toBe("Code is too long (max 50,000 characters)");
    });
  });

  describe("executeCode", () => {
    it("should execute simple Python code successfully", async () => {
      const result = await executeCode("print('Hello, World!')", "python");
      expect(result.status).toBe("success");
      expect(result.output).toContain("Hello, World!");
      expect(result.executionTimeMs).toBeGreaterThan(0);
    });

    it("should execute simple JavaScript code successfully", async () => {
      const result = await executeCode("console.log('Hello, World!')", "javascript");
      expect(result.status).toBe("success");
      expect(result.output).toContain("Hello, World!");
      expect(result.executionTimeMs).toBeGreaterThan(0);
    });

    it("should handle Python syntax errors", async () => {
      const result = await executeCode("print('missing parenthesis'", "python");
      expect(result.status).toBe("error");
      expect(result.error).toBeDefined();
      expect(result.error).toContain("SyntaxError");
    });

    it("should handle JavaScript syntax errors", async () => {
      const result = await executeCode("console.log('missing parenthesis'", "javascript");
      expect(result.status).toBe("error");
      expect(result.error).toBeDefined();
    });

    it("should handle Python runtime errors", async () => {
      const result = await executeCode("x = 1 / 0", "python");
      expect(result.status).toBe("error");
      expect(result.error).toBeDefined();
      expect(result.error).toContain("ZeroDivisionError");
    });

    it("should handle unsupported language", async () => {
      const result = await executeCode("puts 'hello'", "ruby");
      expect(result.status).toBe("error");
      expect(result.error).toContain("Unsupported language");
    });

    it("should execute Python code with multiple lines", async () => {
      const code = `
x = 5
y = 10
print(x + y)
      `.trim();
      const result = await executeCode(code, "python");
      expect(result.status).toBe("success");
      expect(result.output).toContain("15");
    });

    it("should execute JavaScript code with multiple lines", async () => {
      const code = `
const x = 5;
const y = 10;
console.log(x + y);
      `.trim();
      const result = await executeCode(code, "javascript");
      expect(result.status).toBe("success");
      expect(result.output).toContain("15");
    });
  });
});
