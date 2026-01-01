import { appCache } from "./cache";

describe("appCache", () => {
  beforeEach(() => {
    appCache.clear();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("expires entries after ttl", () => {
    appCache.set("foo", { value: 42 }, 50);
    expect(appCache.get("foo")).toEqual({ value: 42 });
    jest.advanceTimersByTime(60);
    expect(appCache.get("foo")).toBeUndefined();
  });
});
