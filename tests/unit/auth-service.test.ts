import { beforeEach, describe, expect, it } from "vitest";

import {
  authenticateRegisteredAdminAccount,
  registerAdminAccount,
  resetRegisteredAdminAccounts,
} from "@/services/auth/account-registry";

const signupInput = {
  fullName: "Seller Baru",
  email: "seller.baru@berkahpreorder.local",
  password: "Berkah2026",
};

describe("auth service", () => {
  beforeEach(async () => {
    await resetRegisteredAdminAccounts();
  });

  it("registers a new account and authenticates it", async () => {
    const signupResult = await registerAdminAccount(signupInput);

    expect(signupResult.ok).toBe(true);

    const loginResult = await authenticateRegisteredAdminAccount({
      email: signupInput.email,
      password: signupInput.password,
    });

    expect(loginResult?.email).toBe(signupInput.email);
    expect(loginResult?.fullName).toBe(signupInput.fullName);
  });

  it("prevents duplicate registration for the same email", async () => {
    await registerAdminAccount(signupInput);
    const duplicateResult = await registerAdminAccount(signupInput);

    expect(duplicateResult.ok).toBe(false);

    if (!duplicateResult.ok) {
      expect(duplicateResult.message).toMatch(/sudah terdaftar/i);
    }
  });
});
