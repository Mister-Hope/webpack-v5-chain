import { createRequire } from "node:module";

import { stringify } from "javascript-stringify";
import { describe, expect, it } from "vitest";
import { EnvironmentPlugin, validate } from "webpack";

import { Config, Plugins } from "../src/Config.js";

const require = createRequire(import.meta.url);

class StringifyPlugin {
  values!: unknown[];

  constructor(...args: unknown[]) {
    this.values = args;
  }

  apply(): string {
    return JSON.stringify(this.values);
  }
}

describe("config", () => {
  it("is ChainedMap", () => {
    const config = new Config();

    config.set("a", "alpha");

    expect(config.store.get("a")).toBe("alpha");
  });

  it("shorthand methods", () => {
    const config = new Config();
    const obj = {};

    config.shorthands.forEach((method) => {
      (obj as any)[method] = "alpha";

      expect((config as any)[method]("alpha")).toBe(config);
    });

    expect(config.entries()).toStrictEqual(obj);
  });

  it("performance is false", () => {
    const config = new Config();
    const instance = config.performance(false);

    expect(instance).toBe(config);
    expect(config.performance.entries()).toBe(false);
  });

  it("bail", () => {
    const config = new Config();
    const instance = config.bail(false);

    expect(instance.toConfig()).toStrictEqual({
      bail: false,
    });
  });

  it("cache", () => {
    const config = new Config();

    const instanceBoolean = config.cache(false);

    expect(instanceBoolean.toConfig()).toStrictEqual({
      cache: false,
    });

    const instanceObject = config.cache({
      allowCollectingMemory: true,
      cacheDirectory: "./",
    } as any);

    expect(instanceBoolean.get("cache")).toStrictEqual({
      allowCollectingMemory: true,
      cacheDirectory: "./",
    });
    expect(instanceObject.toConfig()).toStrictEqual({
      cache: {
        allowCollectingMemory: true,
        cacheDirectory: "./",
      },
    });
  });

  it("name", () => {
    const config = new Config();
    const instance = config.name("aaa");

    expect(instance.toConfig()).toStrictEqual({
      name: "aaa",
    });
  });

  it("entry", () => {
    const config = new Config();

    config.entry("index").add("babel-polyfill").add("src/index.js");

    expect(config.entryPoints.has("index")).toBe(true);
    expect(config.entryPoints.get("index").values()).toStrictEqual([
      "babel-polyfill",
      "src/index.js",
    ]);
  });

  it("emits a single entry description object", () => {
    const config = new Config();
    const description = { import: "./src/app.js", dependOn: "vendor" };

    config.entry("app").add(description);

    expect(config.toConfig()).toStrictEqual({ entry: { app: description } });
  });

  it("flattens array values added to an entry point", () => {
    const config = new Config();

    config.entry("app").add(["alpha", "beta"]);

    expect(config.toConfig().entry).toStrictEqual({ app: ["alpha", "beta"] });
  });

  it("omits entry points without values", () => {
    const config = new Config();

    config.entry("app");
    config.entry("other").add("other.js").clear();

    expect(config.toConfig().entry).toBeUndefined();
  });

  it("throws when an entry point mixes descriptions and strings", () => {
    const config = new Config();

    config.entry("app").add({ import: "./alpha.js" }).add("beta.js");

    expect(() => config.toConfig()).toThrow('Entry point "app" mixes');
  });

  it("merges entry descriptions", () => {
    const config = new Config();

    config.merge({ entry: { app: { import: "./alpha.js" } } });

    expect(config.toConfig().entry).toStrictEqual({ app: { import: "./alpha.js" } });
  });

  it("plugins is created by its own class", () => {
    const config = new Config();

    expect(config.plugins).toBeInstanceOf(Plugins);
  });

  it("plugin empty", () => {
    const config = new Config();
    const instance = config.plugin("stringify").use(StringifyPlugin).end();

    expect(instance).toBe(config);
    expect(config.plugins.has("stringify")).toBe(true);
    expect(config.plugins.get("stringify").get("args")).toStrictEqual([]);
  });

  it("plugin with args", () => {
    const config = new Config();

    config.plugin("stringify").use(StringifyPlugin, ["alpha", "beta"]);

    expect(config.plugins.has("stringify")).toBe(true);
    expect(config.plugins.get("stringify").get("args")).toStrictEqual(["alpha", "beta"]);
  });

  it("toConfig empty", () => {
    const config = new Config();

    expect(config.toConfig()).toStrictEqual({});
  });

  it("toConfig with values", () => {
    const config = new Config();

    config.output
      .path("build")
      .end()
      .mode("development")
      .node({ __dirname: "mock" })
      .devServer.app(undefined as any)
      .client.logging("info")
      .end()
      .end()
      .optimization.nodeEnv("PRODUCTION")
      .minimizer("stringify")
      .use(StringifyPlugin)
      .end()
      .end()
      .target("node")
      .plugin("stringify")
      .use(StringifyPlugin)
      .end()
      .plugin("env")
      .use(require.resolve("webpack/lib/define/EnvironmentPlugin"))
      .end()
      .module.defaultRule("inline")
      .use("banner")
      .loader("banner-loader")
      .options({ prefix: "banner-prefix.txt" })
      .end()
      .end()
      .rule("compile")
      .include.add("alpha")
      .add("beta")
      .end()
      .exclude.add("alpha")
      .add("beta")
      .end()
      .post()
      .pre()
      .test(/\.js$/u)
      .use("babel")
      .loader("babel-loader")
      .options({ presets: ["alpha"] });

    expect(config.toConfig()).toStrictEqual({
      devServer: {
        client: {
          logging: "info",
        },
      },
      mode: "development",
      node: {
        __dirname: "mock",
      },
      optimization: {
        nodeEnv: "PRODUCTION",
        minimizer: [new StringifyPlugin()],
      },
      output: {
        path: "build",
      },
      target: "node",
      plugins: [new StringifyPlugin(), new EnvironmentPlugin()],
      module: {
        defaultRules: [
          {
            use: [
              {
                loader: "banner-loader",
                options: { prefix: "banner-prefix.txt" },
              },
            ],
          },
        ],
        rules: [
          {
            include: ["alpha", "beta"],
            exclude: ["alpha", "beta"],
            enforce: "pre",
            test: /\.js$/u,
            use: [
              {
                loader: "babel-loader",
                options: { presets: ["alpha"] },
              },
            ],
          },
        ],
      },
    });
  });

  it("merge empty", () => {
    const config = new Config();

    const obj = {
      mode: "development",
      node: {
        __dirname: "mock",
      },
      optimization: {
        nodeEnv: "PRODUCTION",
      },
      output: {
        path: "build",
      },
      target: "node",
      entry: {
        index: ["babel-polyfill", "src/index.js"],
      },
      plugin: { stringify: { plugin: new StringifyPlugin(), args: [] } },
    };

    const instance = config.merge(obj);

    expect(instance).toBe(config);

    expect(config.toConfig()).toStrictEqual({
      mode: "development",
      node: {
        __dirname: "mock",
      },
      optimization: {
        nodeEnv: "PRODUCTION",
      },
      output: {
        path: "build",
      },
      target: "node",
      entry: {
        index: ["babel-polyfill", "src/index.js"],
      },
      plugins: [new StringifyPlugin()],
    });
  });

  it("merge with values", () => {
    const config = new Config();

    config.output
      .path("build")
      .end()
      .mode("development")
      .node({ __dirname: "mock" })
      .optimization.nodeEnv("PRODUCTION")
      .end()
      .entry("index")
      .add("babel-polyfill")
      .end()
      .target("node")
      .plugin("stringify")
      .use(StringifyPlugin)
      .end();

    const obj = {
      mode: "production",
      output: {
        path: "build",
      },
      target: "browser",
      entry: {
        index: "src/index.js",
      },
      plugin: { env: { plugin: new EnvironmentPlugin() } },
    };

    const instance = config.merge(obj);

    expect(instance).toBe(config);

    expect(config.toConfig()).toStrictEqual({
      mode: "production",
      node: {
        __dirname: "mock",
      },
      optimization: {
        nodeEnv: "PRODUCTION",
      },
      output: {
        path: "build",
      },
      target: "browser",
      entry: {
        index: ["babel-polyfill", "src/index.js"],
      },
      plugins: [new StringifyPlugin(), new EnvironmentPlugin()],
    });
  });

  it("merge with omit", () => {
    const config = new Config();

    config.output
      .path("build")
      .end()
      .mode("development")
      .node({ __dirname: "mock" })
      .optimization.nodeEnv("PRODUCTION")
      .end()
      .entry("index")
      .add("babel-polyfill")
      .end()
      .target("node")
      .plugin("stringify")
      .use(StringifyPlugin)
      .end();

    const obj = {
      mode: "production",
      output: {
        path: "build",
      },
      target: "browser",
      entry: {
        index: "src/index.js",
      },
      plugin: { env: { plugin: new EnvironmentPlugin() } },
    };

    const instance = config.merge(obj, ["target"]);

    expect(instance).toBe(config);

    expect(config.toConfig()).toStrictEqual({
      mode: "production",
      node: {
        __dirname: "mock",
      },
      optimization: {
        nodeEnv: "PRODUCTION",
      },
      output: {
        path: "build",
      },
      target: "node",
      entry: {
        index: ["babel-polyfill", "src/index.js"],
      },
      plugins: [new StringifyPlugin(), new EnvironmentPlugin()],
    });
  });

  it("validate empty", () => {
    const config = new Config();

    expect(() => {
      validate(config.toConfig());
    }).not.toThrow();
  });

  it("validate with entry", () => {
    const config = new Config();

    config.entry("index").add("src/index.js");

    expect(() => {
      validate(config.toConfig());
    }).not.toThrow();
  });

  it("validate with values", () => {
    const config = new Config();

    config
      .entry("index")
      .add("babel-polyfill")
      .add("src/index.js")
      .end()
      .output.path("/build")
      .end()
      .mode("development")
      .optimization.nodeEnv("PRODUCTION")
      .end()
      .node({ __dirname: "mock" })
      .target("node")
      .plugin("stringify")
      .use(StringifyPlugin)
      .end()
      .plugin("env")
      .use(require.resolve("webpack/lib/define/EnvironmentPlugin"), [{ VAR: false }])
      .end()
      .module.rule("compile")
      .include.add("/alpha")
      .add("/beta")
      .end()
      .exclude.add("/alpha")
      .add("/beta")
      .end()
      .sideEffects(false)
      .post()
      .pre()
      .test(/\.js$/u)
      .use("babel")
      .loader("babel-loader")
      .options({ presets: ["alpha"] });

    expect(() => {
      validate(config.toConfig());
    }).not.toThrow();
  });

  it("toString escapes non-string rule and use names", () => {
    const config = new Config();

    (config.module.rule as unknown as (name: number) => unknown)(1);
    (config.module.rule as unknown as (name: number) => { use: (name: number) => unknown })(2).use(
      3,
    );

    expect(() => config.toString()).not.toThrow();
    expect(config.toString()).toContain("config.module.rule('1')");
  });

  it("toString", () => {
    const config = new Config();

    config.module.rule("alpha").oneOf("beta").use("babel").loader("babel-loader");

    // Nested rules
    config.module.rule("alpha").rule("nested").use("babel").loader("babel-loader");

    // Default rules
    config.module.defaultRule("default").rule("nested").use("babel").loader("babel-loader");

    const envPluginPath = require.resolve("webpack/lib/define/EnvironmentPlugin");
    const stringifiedEnvPluginPath = stringify(envPluginPath);

    class FooPlugin {}
    (FooPlugin as any).__expression = `require('foo-plugin')`;

    config
      .plugin("env")
      .use(envPluginPath, [{ VAR: false }])
      .end()
      .plugin("gamma")
      .use(FooPlugin)
      .end()
      .plugin("delta")
      .use(class BarPlugin {}, ["bar"])
      .end()
      .plugin("epsilon")
      .use(class BazPlugin {}, [{ num: 1 }, [2, 3]]);

    config.resolve.plugin("resolver").use(FooPlugin);
    config.optimization.minimizer("minifier").use(FooPlugin);

    expect(config.toString().trim()).toBe(
      `
{
  resolve: {
    plugins: [
      /* config.resolve.plugin('resolver') */
      new (require('foo-plugin'))()
    ]
  },
  module: {
    defaultRules: [
      /* config.module.defaultRule('default') */
      {
        rules: [
          /* config.module.defaultRule('default').rule('nested') */
          {
            use: [
              /* config.module.defaultRule('default').rule('nested').use('babel') */
              {
                loader: 'babel-loader'
              }
            ]
          }
        ]
      }
    ],
    rules: [
      /* config.module.rule('alpha') */
      {
        rules: [
          /* config.module.rule('alpha').rule('nested') */
          {
            use: [
              /* config.module.rule('alpha').rule('nested').use('babel') */
              {
                loader: 'babel-loader'
              }
            ]
          }
        ],
        oneOf: [
          /* config.module.rule('alpha').oneOf('beta') */
          {
            use: [
              /* config.module.rule('alpha').oneOf('beta').use('babel') */
              {
                loader: 'babel-loader'
              }
            ]
          }
        ]
      }
    ]
  },
  optimization: {
    minimizer: [
      /* config.optimization.minimizer('minifier') */
      new (require('foo-plugin'))()
    ]
  },
  plugins: [
    /* config.plugin('env') */
    new (require(${stringifiedEnvPluginPath}))(
      {
        VAR: false
      }
    ),
    /* config.plugin('gamma') */
    new (require('foo-plugin'))(),
    /* config.plugin('delta') */
    new BarPlugin(
      'bar'
    ),
    /* config.plugin('epsilon') */
    new BazPlugin(
      {
        num: 1
      },
      [
        2,
        3
      ]
    )
  ]
}
  `.trim(),
    );
  });

  it("toString for functions with custom expression", () => {
    const fn = function fn() {};

    (fn as any).__expression = `require('foo')`;

    const config = new Config();

    config.module.rule("alpha").include.add(fn as any);

    expect(config.toString().trim()).toBe(
      `
{
  module: {
    rules: [
      /* config.module.rule('alpha') */
      {
        include: [
          require('foo')
        ]
      }
    ]
  }
}
  `.trim(),
    );
  });

  it("toString with custom prefix", () => {
    const config = new Config();

    config.plugin("foo").use(class TestPlugin {});

    expect(config.toString({ configPrefix: "neutrino.config" }).trim()).toBe(
      `
{
  plugins: [
    /* neutrino.config.plugin('foo') */
    new TestPlugin()
  ]
}
  `.trim(),
    );
  });

  it("static Config.toString", () => {
    const config = new Config();
    const sass = {
      __expression: `require('sass')`,
      render() {},
    };

    config.plugin("foo").use(class TestPlugin {});

    const configWithModules = Object.assign(config.toConfig(), {
      module: {
        defaultRules: [
          {
            use: [
              {
                loader: "banner-loader",
                options: {
                  prefix: "banner-prefix.txt",
                  implementation: sass,
                },
              },
            ],
          },
        ],
      },
    });

    expect(Config.toString(configWithModules).trim()).toBe(
      `
{
  plugins: [
    /* config.plugin('foo') */
    new TestPlugin()
  ],
  module: {
    defaultRules: [
      {
        use: [
          {
            loader: 'banner-loader',
            options: {
              prefix: 'banner-prefix.txt',
              implementation: require('sass')
            }
          }
        ]
      }
    ]
  }
}
  `.trim(),
    );
  });

  it("toString with long function", () => {
    const config = new Config();
    config.set(
      "long",
      () =>
        "this is a very long function that should be omitted in the toString output to keep things clean and readable for the user",
    );

    expect(config.toString()).toContain("/* omitted long function */");
  });

  it("toString with anonymous plugin and no constructor name", () => {
    const config = new Config();
    // Using an object without a name property as a plugin
    const plugin = { apply: () => {} };
    config.plugin("anonymous").use(plugin, ["arg1"]);

    const output = config.toString();

    expect(output).toContain("/* config.plugin('anonymous') */");
    expect(output).toContain("args: [");
    expect(output).toContain("'arg1'");
  });

  it("toString with custom __expression on object", () => {
    const config = new Config();
    config.set("expr", { __expression: "MY_EXPRESSION" });

    expect(config.toString()).toContain("MY_EXPRESSION");
  });

  it("toString with rule without ruleTypes", () => {
    const config = Config.toString({
      module: {
        rules: [Object.defineProperty({ test: /\.js$/u }, "__ruleNames", { value: ["alpha"] })],
      },
    });

    expect(config).toContain(".rule('alpha')");
  });

  it("toString with plugin without args", () => {
    const config = Config.toString({
      plugins: [
        Object.defineProperties({} as any, {
          __pluginName: { value: "foo" },
          __pluginType: { value: "plugin" },
        }),
      ],
    });

    expect(config).toContain("/* config.plugin('foo') */");
    expect(config).toContain("{}");
  });

  it("merge with entry and plugin omit", () => {
    const config = new Config();
    config.merge(
      {
        entry: { main: "src/index.js" },
        plugin: { foo: { plugin: class {}, args: [] } },
        mode: "development",
      },
      ["entry", "plugin"],
    );

    expect(config.entryPoints.has("main")).toBe(false);
    expect(config.plugins.has("foo")).toBe(false);
    expect(config.get("mode")).toBe("development");
  });

  it("merge without omit arg", () => {
    const config = new Config();
    config.merge({ mode: "production" });

    expect(config.get("mode")).toBe("production");
  });

  it("merge with all omissions", () => {
    const config = new Config();
    config.merge(
      {
        output: { path: "a" },
        resolve: { alias: { b: "c" } },
        resolveLoader: { alias: { d: "e" } },
        devServer: { port: 1 },
        optimization: { minimize: true },
        performance: { hints: false },
        module: { noParse: /f/u },
      },
      ["output", "resolve", "resolveLoader", "devServer", "optimization", "performance", "module"],
    );

    expect(config.toConfig()).toStrictEqual({});
  });

  it("merge with performance false", () => {
    const config = new Config();

    config.merge({ performance: false });

    expect(config.toConfig()).toStrictEqual({ performance: false });
  });

  it("merge with performance object", () => {
    const config = new Config();

    config.merge({ performance: { hints: false } });

    expect(config.toConfig()).toStrictEqual({ performance: { hints: false } });
  });

  it.each([
    ["string", "src/index.js"],
    ["array", ["src/index.js"]],
    ["function", () => ({ main: "src/index.js" })],
  ])("merge rejects a raw %s entry", (_name, entry) => {
    const config = new Config();

    expect(() => config.merge({ entry })).toThrow('Config.merge() expects "entry" to be an object');
  });

  it("merge rejects raw plugins", () => {
    const config = new Config();

    expect(() => config.merge({ plugins: [StringifyPlugin] })).toThrow(
      "Config.merge() uses the chain schema",
    );
  });

  it("merge omitted entry and plugins are ignored", () => {
    const config = new Config();

    config.merge({ entry: "src/index.js", plugins: [StringifyPlugin] }, ["entry", "plugins"]);

    expect(config.toConfig()).toStrictEqual({});
  });

  it("merge with no arguments uses default empty object", () => {
    const config = new Config();
    config.mode("development");
    config.merge();

    expect(config.get("mode")).toBe("development");
  });
});
