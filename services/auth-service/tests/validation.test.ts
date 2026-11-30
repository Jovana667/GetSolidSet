import { validateEmail, validatePassword } from "../src/utils/validation";

// Unit tests: check the validation helper functions on their own

describe("validateEmail", () => {
  it("accepts a valid email address", () => {
    expect(validateEmail("trainer@getsolidset.com")).toBe(true);
  });

  it("rejects an email with no @ symbol", () => {
    expect(validateEmail("trainer.getsolidset.com")).toBe(false);
  });

  it("rejects an email with no domain ending", () => {
    expect(validateEmail("trainer@getsolidset")).toBe(false);
  });

  it("rejects an email containing spaces", () => {
    expect(validateEmail("trainer @getsolidset.com")).toBe(false);
  });

  it("rejects an empty string", () => {
    expect(validateEmail("")).toBe(false);
  });
});

describe("validatePassword", () => {
  it("accepts a password with 8+ characters, a number and a special character", () => {
    expect(validatePassword("Secure123!")).toBe(true);
  });

  it("rejects a password shorter than 8 characters", () => {
    expect(validatePassword("Ab1!")).toBe(false);
  });

  it("rejects a password with no number", () => {
    expect(validatePassword("Password!")).toBe(false);
  });

  it("rejects a password with no special character", () => {
    expect(validatePassword("Password123")).toBe(false);
  });
});