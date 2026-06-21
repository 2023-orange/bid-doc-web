import type { Directive } from 'vue'

interface DraggableElement extends HTMLElement {
  _draggable?: {
    onMouseDown: (e: MouseEvent) => void
    onMouseMove: (e: MouseEvent) => void
    onMouseUp: () => void
  }
}

/**
 * 弹窗拖拽指令
 * 用法: v-draggable
 * 使对话框可以通过鼠标拖动移动位置
 */
export const draggable: Directive = {
  mounted(el: DraggableElement) {
    // 查找对话框头部作为拖拽手柄
    const header = el.querySelector('.el-dialog__header') as HTMLElement
    if (!header) return

    // 添加拖拽样式
    header.style.cursor = 'move'
    header.style.userSelect = 'none'

    let isDragging = false
    let startX = 0
    let startY = 0
    let offsetX = 0
    let offsetY = 0

    const onMouseDown = (e: MouseEvent) => {
      // 只响应左键
      if (e.button !== 0) return

      // 点击关闭按钮时不触发拖拽
      const target = e.target as HTMLElement
      if (target.closest('.el-dialog__headerbtn, .el-dialog__close')) return

      isDragging = true
      startX = e.clientX
      startY = e.clientY

      // 获取当前transform值
      const style = window.getComputedStyle(el)
      const matrix = style.transform
      if (matrix && matrix !== 'none') {
        const values = matrix.match(/matrix\((.+)\)/)
        if (values && values[1]) {
          const parts = values[1].split(', ')
          offsetX = parseFloat(parts[4]) || 0
          offsetY = parseFloat(parts[5]) || 0
        }
      } else {
        offsetX = 0
        offsetY = 0
      }

      document.addEventListener('mousemove', onMouseMove)
      document.addEventListener('mouseup', onMouseUp)
      e.preventDefault()
    }

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return

      const deltaX = e.clientX - startX
      const deltaY = e.clientY - startY

      const newX = offsetX + deltaX
      const newY = offsetY + deltaY

      // 限制拖拽范围，防止完全移出视口
      const rect = el.getBoundingClientRect()
      const maxX = window.innerWidth - rect.width / 2
      const maxY = window.innerHeight - 100 // 至少保留100px在视口内
      const minX = -(rect.width / 2)
      const minY = -50

      const finalX = Math.max(minX, Math.min(maxX, newX))
      const finalY = Math.max(minY, Math.min(maxY, newY))

      el.style.transform = `translate(${finalX}px, ${finalY}px)`
    }

    const onMouseUp = () => {
      isDragging = false
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
    }

    // 保存事件处理器引用以便清理
    el._draggable = {
      onMouseDown,
      onMouseMove,
      onMouseUp
    }

    header.addEventListener('mousedown', onMouseDown)
  },

  unmounted(el: DraggableElement) {
    const header = el.querySelector('.el-dialog__header') as HTMLElement
    if (header && el._draggable) {
      header.removeEventListener('mousedown', el._draggable.onMouseDown)
      document.removeEventListener('mousemove', el._draggable.onMouseMove)
      document.removeEventListener('mouseup', el._draggable.onMouseUp)
      delete el._draggable
    }
  }
}
