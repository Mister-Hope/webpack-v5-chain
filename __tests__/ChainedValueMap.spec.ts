import { describe, expect, it, vi } from "vitest";

import { ChainedValueMap } from "../src/utils/ChainedValueMap.js";

describe("chained value map", () => {
  it("is Chainable", () => {
    const parent = { parent: true };
    const map = new ChainedValueMap(parent);

    expect(map.end()).toBe(parent);
  });

  it("creates a backing Map", () => {
    const map = new ChainedValueMap();

    expect(map.store instanceof Map).toBe(true);
  });

  it("set", () => {
    const map = new ChainedValueMap();

    expect(map.set("a", "alpha")).toBe(map);
    expect(map.store.get("a")).toBe("alpha");
  });

  it("get", () => {
    const map = new ChainedValueMap();

    expect(map.set("a", "alpha")).toBe(map);
    expect(map.get("a")).toBe("alpha");
  });

  it("getOrCompute", () => {
    const map = new ChainedValueMap();

    expect(map.get("a")).toBeUndefined();
    expect(map.getOrCompute("a", () => "alpha")).toBe("alpha");
    expect(map.get("a")).toBe("alpha");
  });

  it("clear", () => {
    const map = new ChainedValueMap();

    map.set("a", "alpha");
    map.set("b", "beta");
    map.set("c", "gamma");

    expect(map.store.size).toBe(3);
    expect(map.clear()).toBe(map);
    expect(map.store.size).toBe(0);
  });

  it("delete", () => {
    const map = new ChainedValueMap();

    map.set("a", "alpha");
    map.set("b", "beta");
    map.set("c", "gamma");

    expect(map.delete("b")).toBe(map);
    expect(map.store.size).toBe(2);
    expect(map.store.has("b")).toBe(false);
  });

  it("has", () => {
    const map = new ChainedValueMap();

    map.set("a", "alpha");
    map.set("b", "beta");
    map.set("c", "gamma");

    expect(map.has("b")).toBe(true);
    expect(map.has("d")).toBe(false);
    expect(map.has("b")).toBe(map.store.has("b"));
  });

  it("values", () => {
    const map = new ChainedValueMap();

    map.set("a", "alpha");
    map.set("b", "beta");
    map.set("c", "gamma");

    expect(map.values()).toStrictEqual(["alpha", "beta", "gamma"]);
  });

  it("entries with values", () => {
    const map = new ChainedValueMap();

    map.set("a", "alpha");
    map.set("b", "beta");
    map.set("c", "gamma");

    expect(map.entries()).toStrictEqual({ a: "alpha", b: "beta", c: "gamma" });
  });

  it("entries with no values", () => {
    const map = new ChainedValueMap();

    expect(map.entries()).toBeUndefined();
  });

  it("merge with no values", () => {
    const map = new ChainedValueMap();
    const obj = { a: "alpha", b: "beta", c: "gamma" };

    expect(map.merge(obj)).toBe(map);
    expect(map.entries()).toStrictEqual(obj);
  });

  it("merge with existing values", () => {
    const map = new ChainedValueMap();
    const obj = { a: "alpha", b: "beta", c: "gamma" };

    map.set("d", "delta");

    expect(map.merge(obj)).toBe(map);
    expect(map.entries()).toStrictEqual({
      a: "alpha",
      b: "beta",
      c: "gamma",
      d: "delta",
    });
  });

  it("merge with overriding values", () => {
    const map = new ChainedValueMap();
    const obj = { a: "alpha", b: "beta", c: "gamma" };

    map.set("b", "delta");

    expect(map.merge(obj)).toBe(map);
    expect(map.entries()).toStrictEqual({ a: "alpha", b: "beta", c: "gamma" });
  });

  it("merge with omitting keys", () => {
    const map = new ChainedValueMap();
    const obj = { a: "alpha", b: "beta", c: "gamma" };

    map.merge(obj, ["b"]);

    expect(map.entries()).toStrictEqual({ a: "alpha", c: "gamma" });
  });

  it("when true", () => {
    const map = new ChainedValueMap();
    const right = (instance: ChainedValueMap<unknown>) => {
      expect(instance).toBe(map);

      instance.set("alpha", "a");
    };
    const left = (instance: ChainedValueMap<unknown>) => {
      instance.set("beta", "b");
    };

    expect(map.when(true, right, left)).toBe(map);
    expect(map.has("alpha")).toBe(true);
    expect(map.has("beta")).toBe(false);
  });

  it("when false", () => {
    const map = new ChainedValueMap();
    const right = (instance: ChainedValueMap<unknown>) => {
      instance.set("alpha", "a");
    };
    const left = (instance: ChainedValueMap<unknown>) => {
      expect(instance).toBe(map);

      instance.set("beta", "b");
    };

    expect(map.when(false, right, left)).toBe(map);
    expect(map.has("alpha")).toBe(false);
    expect(map.has("beta")).toBe(true);
  });

  it("clean undefined", () => {
    const map = new ChainedValueMap();

    map.set("alpha", undefined);
    map.set("beta", "b");

    expect("alpha" in (map.entries() as Record<string, unknown>)).toBe(true);
    expect("alpha" in map.omitEmpty(map.entries() as Record<string, unknown>)).toBe(false);
    expect("beta" in map.omitEmpty(map.entries() as Record<string, unknown>)).toBe(true);
  });

  it("clean empty array", () => {
    const map = new ChainedValueMap();

    map.set("alpha", []);

    expect("alpha" in (map.entries() as Record<string, unknown>)).toBe(true);
    expect("alpha" in map.omitEmpty(map.entries() as Record<string, unknown>)).toBe(false);
  });

  it("clean empty object", () => {
    const map = new ChainedValueMap();

    map.set("alpha", {});

    expect("alpha" in (map.entries() as Record<string, unknown>)).toBe(true);
    expect("alpha" in map.omitEmpty(map.entries() as Record<string, unknown>)).toBe(false);
  });

  it("should apply set value", () => {
    const map = new ChainedValueMap();

    map("aaa");

    expect(map.value).toBe("aaa");
  });

  it("set will clean value", () => {
    const map = new ChainedValueMap();

    map("aaa");

    expect(map.set("a", "alpha")).toBe(map);
    expect(map.store.get("a")).toBe("alpha");
    expect(map.value).toBeUndefined();
  });

  it("fn value will clear store", () => {
    const map = new ChainedValueMap();

    expect(map.set("a", "alpha")).toBe(map);
    expect(map.store.get("a")).toBe("alpha");

    map("aaa");

    expect(map.value).toBe("aaa");
    expect(map.store.size).toBe(0);
  });

  it("getOrCompute will clean value", () => {
    const map = new ChainedValueMap();

    map("aaa");

    expect(map.getOrCompute("a", () => "alpha")).toBe("alpha");
    expect(map.get("a")).toBe("alpha");
    expect(map.value).toBeUndefined();
  });

  it("clear will clean value", () => {
    const map = new ChainedValueMap();

    map("aaa");

    expect(map.value).toBe("aaa");

    map.clear();

    expect(map.value).toBeUndefined();
  });

  it("clear resets to map mode with empty values", () => {
    const map = new ChainedValueMap();

    map("aaa");
    map.clear();

    expect(map.useMap).toBe(true);
    expect(map.entries()).toBeUndefined();
    expect(map.values()).toStrictEqual([]);
  });

  it("entries with return value or map", () => {
    const map = new ChainedValueMap();

    map("aaa");

    expect(map.entries()).toBe("aaa");

    map.set("a", "alpha");
    map.set("b", "beta");
    map.set("c", "gamma");

    expect(map.entries()).toStrictEqual({ a: "alpha", b: "beta", c: "gamma" });

    map("aaa");

    expect(map.entries()).toBe("aaa");
  });

  it("classCall and values/entries edge cases", () => {
    const map = new ChainedValueMap();
    map.set("a", 1);

    // classCall sets value and useMap = false
    map("custom-value");

    expect(map.values()).toBe("custom-value");
    expect(map.entries()).toBe("custom-value");

    // set sets useMap = true again
    map.set("b", 2);

    expect(map.values()).toStrictEqual([2]);
  });

  it("order with falsy entries skips __before/__after resolution", () => {
    const map = new ChainedValueMap();

    // store a falsy value – the !entries[name] branch skips processing
    map.set("a", null);
    map.set("b", 0);
    map.set("c", false);

    const result = map.values();

    expect(result).toStrictEqual([null, 0, false]);
  });

  it("order respects __before", () => {
    const map = new ChainedValueMap();

    map.set("b", { __before: "a", val: "B" });
    map.set("a", { val: "A" });

    const vals = map.values() as { val: string }[];

    expect(vals.map((v) => v.val)).toStrictEqual(["B", "A"]);
  });

  it("order respects __after", () => {
    const map = new ChainedValueMap();

    map.set("a", { val: "A" });
    map.set("b", { __after: "c", val: "B" });
    map.set("c", { val: "C" });

    const vals = map.values() as { val: string }[];

    expect(vals.map((v) => v.val)).toStrictEqual(["A", "C", "B"]);
  });

  it("merge deep-merges existing object values", () => {
    const map = new ChainedValueMap();

    map.set("opts", { a: 1, b: 2 });
    map.merge({ opts: { b: 99, c: 3 } });

    expect(map.get("opts")).toStrictEqual({ a: 1, b: 99, c: 3 });
  });

  it("batch executes handler and returns this", () => {
    const map = new ChainedValueMap();

    const result = map.batch((instance) => {
      instance.set("a", "alpha");
      instance.set("b", "beta");
    });

    expect(result).toBe(map);
    expect(map.get("a")).toBe("alpha");
    expect(map.get("b")).toBe("beta");
  });

  it("getOrCompute returns existing value without calling fn", () => {
    const map = new ChainedValueMap();

    map.set("a", "existing");

    const fn = vi.fn<() => string>(() => "computed");
    const result = map.getOrCompute("a", fn);

    expect(result).toBe("existing");
    expect(fn).not.toHaveBeenCalled();
  });

  it("when with no handlers uses defaults (no-op)", () => {
    const map = new ChainedValueMap();

    map.set("x", 1);

    // Both branches should be no-ops with default empty handlers
    expect(map.when(true)).toBe(map);
    expect(map.when(false)).toBe(map);
    expect(map.get("x")).toBe(1);
  });

  it("throws when extending an existing method", () => {
    const map = new ChainedValueMap();

    expect(() => map.extend(["set"])).toThrow('Cannot extend the chained map with "set"');
  });
});
