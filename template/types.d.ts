// Every value the hooks module keeps with atom/read/update is declared here,
// under the plugin's name. Rename 'mod-template' along with plugin.json.
export type Greeted = boolean

declare module 'claude-code' {
  interface PluginState {
    'mod-template': { greeted: Greeted }
  }
}
