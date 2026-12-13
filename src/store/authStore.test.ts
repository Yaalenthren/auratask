import { useAuthStore } from "./authStore";
import { DEMO_CREDENTIALS } from "../services/authService";

vi.mock("../utils/wait", () => ({ wait: () => Promise.resolve() }));

const STORAGE_KEY = "auratask.auth";

beforeEach(() => {
  sessionStorage.clear();
  useAuthStore.setState({ token: null, user: null });
});

describe("useAuthStore", () => {
  it("stores a token and user after a successful login", async () => {
    await useAuthStore
      .getState()
      .login(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);

    const { token, user } = useAuthStore.getState();
    expect(token).toMatch(/^demo-token-/);
    expect(user?.email).toBe(DEMO_CREDENTIALS.email);
  });

  it("rejects wrong credentials and leaves the state unchanged", async () => {
    await expect(
      useAuthStore.getState().login(DEMO_CREDENTIALS.email, "wrong-password"),
    ).rejects.toThrow("Incorrect email or password.");

    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it("clears the token and user on logout", async () => {
    await useAuthStore
      .getState()
      .login(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);

    useAuthStore.getState().logout();

    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it("keeps the session in sessionStorage and removes the token on logout", async () => {
    await useAuthStore
      .getState()
      .login(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);
    expect(sessionStorage.getItem(STORAGE_KEY)).toContain("demo-token-");

    useAuthStore.getState().logout();
    expect(sessionStorage.getItem(STORAGE_KEY)).not.toContain("demo-token-");
  });
});
