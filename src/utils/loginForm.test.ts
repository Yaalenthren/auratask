import {
  EMPTY_LOGIN_FORM,
  PASSWORD_MIN_LENGTH,
  validateLoginForm,
} from "./loginForm";

describe("validateLoginForm", () => {
  it("asks for both fields when the form is empty", () => {
    const errors = validateLoginForm(EMPTY_LOGIN_FORM);
    expect(errors.email).toBe("Enter your email address.");
    expect(errors.password).toBe("Enter your password.");
  });

  it("rejects a badly formed email and a short password", () => {
    const errors = validateLoginForm({
      email: "not-an-email",
      password: "x".repeat(PASSWORD_MIN_LENGTH - 1),
    });
    expect(errors.email).toMatch(/valid email address/);
    expect(errors.password).toMatch(/at least 8 characters/);
  });

  it("accepts a valid email and password", () => {
    const errors = validateLoginForm({
      email: "name@example.com",
      password: "longenough1",
    });
    expect(errors).toEqual({});
  });
});
