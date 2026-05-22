import { readdirSync, existsSync, readFileSync } from 'fs';
import { resolve, extname } from 'path';

export class PluginLoader {
  constructor(engine) {
    this.engine = engine;
    this.plugins = new Map();
    this.hooks = {
      beforeReason: [],
      afterReason: [],
      onError: [],
    };
  }

  async loadFromDir(dir) {
    if (!existsSync(dir)) return;

    const files = readdirSync(dir).filter(f =>
      f.endsWith('.js') && !f.startsWith('_') && f !== 'plugin-loader.js'
    );

    for (const file of files) {
      try {
        const plugin = await import(resolve(dir, file));
        this.register(file.replace('.js', ''), plugin.default || plugin);
      } catch (e) {
        console.error(`Failed to load plugin ${file}: ${e.message}`);
      }
    }
  }

  register(name, plugin) {
    if (typeof plugin === 'function') {
      plugin = { init: plugin };
    }

    this.plugins.set(name, plugin);

    if (plugin.beforeReason) this.hooks.beforeReason.push(plugin.beforeReason);
    if (plugin.afterReason) this.hooks.afterReason.push(plugin.afterReason);
    if (plugin.onError) this.hooks.onError.push(plugin.onError);

    if (plugin.init) {
      plugin.init(this.engine);
    }
  }

  async runHook(hookName, data) {
    let result = data;
    for (const hook of this.hooks[hookName] || []) {
      result = await hook(result) || result;
    }
    return result;
  }

  list() {
    return Array.from(this.plugins.entries()).map(([name, plugin]) => ({
      name,
      hasBeforeHook: !!plugin.beforeReason,
      hasAfterHook: !!plugin.afterReason,
      description: plugin.description || '',
    }));
  }
}

export default PluginLoader;
