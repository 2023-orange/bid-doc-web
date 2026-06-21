import type { App } from 'vue'
import { draggable } from './draggable'

/**
 * 注册全局指令
 */
export function registerDirectives(app: App) {
  app.directive('draggable', draggable)
}
