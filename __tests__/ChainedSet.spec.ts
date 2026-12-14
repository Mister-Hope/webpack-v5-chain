import { describe, expect, it } from "vitest";

import { ChainedSet, TypedChainedSet } from "../src/utils/ChainedSet.js";

describe("chained set", () => {
  it("is Chainable", () => {
    const parent = { parent: true };
    const set = new ChainedSet(parent);

    expect(set.end()).toBe(parent);
  });

  it("creates a backing Set", () => {
    const set = new ChainedSet();

    expect(set.store instanceof Set).toBe(true);
  });

  it("add", () => {
    const set = new ChainedSet();

    expect(set.add("alpha")).toBe(set);
    expect(set.store.has("alpha")).toBe(true);
    expect(set.store.size).toBe(1);
  });

  it("prepend", () => {
    const set = new ChainedSet();

    set.add("alpha");

    expect(set.prepend("beta")).toBe(set);
    expect(set.store.has("beta")).toBe(true);
    expect([...set.store]).toStrictEqual(["beta", "alpha"]);
  });

  it("clear", () => {
    const set = new ChainedSet();

    set.add("alpha");
    set.add("beta");
    set.add("gamma");

    expect(set.store.size).toBe(3);
    expect(set.clear()).toBe(set);
    expect(set.store.size).toBe(0);
  });

  it("delete", () => {
    const set = new ChainedSet();

    set.add("alpha");
    set.add("beta");
    set.add("gamma");

    expect(set.delete("beta")).toBe(set);
    expect(set.store.size).toBe(2);
    expect(set.store.has("beta")).toBe(false);
  });

  it("has", () => {
    const set = new ChainedSet();

    set.add("alpha");
    set.add("beta");
    set.add("gamma");

    expect(set.has("beta")).toBe(true);
    expect(set.has("delta")).toBe(false);
    expect(set.has("beta")).toBe(set.store.has("beta"));
  });

  it("values", () => {
    const set = new ChainedSet();

    set.add("alpha");
    set.add("beta");
    set.add("gamma");

    expect(set.values()).toStrictEqual(["alpha", "beta", "gamma"]);
  });

  it("merge with no values", () => {
    const set = new ChainedSet();
    const arr = ["alpha", "beta", "gamma"];

    expect(set.merge(arr)).toBe(set);
    expect(set.values()).toStrictEqual(arr);
  });

  it("merge with existing values", () => {
    const set = new ChainedSet();
    const arr = ["alpha", "beta", "gamma"];

    set.add("delta");

    expect(set.merge(arr)).toBe(set);
    expect(set.values()).toStrictEqual(["delta", "alpha", "beta", "gamma"]);
  });

  it("merge with a single value", () => {
    const set = new ChainedSet();

    expect(set.merge("alpha")).toBe(set);
    expect(set.values()).toStrictEqual(["alpha"]);
  });

  it("merge deduplicates values", () => {
    const set = new ChainedSet();

    set.add("beta");

    expect(set.merge(["alpha", "alpha", "beta"])).toBe(set);
    expect(set.values()).toStrictEqual(["beta", "alpha"]);
  });

  it("when true", () => {
    const set = new ChainedSet();
    const right = (instance: ChainedSet): void => {
      expect(instance).toBe(set);

      instance.add("alpha");
    };
    const left = (instance: ChainedSet): void => {
      instance.add("beta");
    };

    expect(set.when(true, right, left)).toBe(set);
    expect(set.has("alpha")).toBe(true);
    expect(set.has("beta")).toBe(false);
  });

  it("when false", () => {
    const set = new ChainedSet();
    const right = (instance: ChainedSet): void => {
      instance.add("alpha");
    };
    const left = (instance: ChainedSet): void => {
      expect(instance).toBe(set);

      instance.add("beta");
    };

    expect(set.when(false, right, left)).toBe(set);
    expect(set.has("alpha")).toBe(false);
    expect(set.has("beta")).toBe(true);
  });

  it("when with defaults", () => {
    const set = new ChainedSet();
    set.when(true);
    set.when(false);

    expect(set.values()).toStrictEqual([]);
  });

  it("keeps the store reference when prepending and merging", () => {
    const set = new TypedChainedSet<string>();
    const { store } = set;

    set.prepend("alpha").merge(["beta", "alpha"]);

    expect(set.store).toBe(store);
    expect([...set.store]).toStrictEqual(["alpha", "beta"]);
  });
});
