/**
 * 格式化文件大小
 * @param bytes 字节数
 * @returns 格式化后的字符串，如 "1.5 MB"
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

/**
 * 根据 MIME 类型获取文件图标
 * @param mimeType MIME 类型
 * @returns Element Plus 图标名称
 */
export const getMimeTypeIcon = (mimeType: string): string => {
  const iconMap: Record<string, string> = {
    'application/pdf': 'Document',
    'application/msword': 'Document',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Document',
    'application/vnd.ms-excel': 'Grid',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Grid',
    'application/vnd.ms-powerpoint': 'Present',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'Present',
    'image/jpeg': 'Picture',
    'image/png': 'Picture',
    'image/gif': 'Picture',
    'image/svg+xml': 'Picture',
    'text/plain': 'Document',
    'application/zip': 'FolderOpened',
    'application/x-rar-compressed': 'FolderOpened',
    'application/x-7z-compressed': 'FolderOpened'
  }
  return iconMap[mimeType] || 'Document'
}

/**
 * 根据 MIME 类型获取文件类型标签颜色
 * @param mimeType MIME 类型
 * @returns Element Plus 标签类型
 */
export const getMimeTypeColor = (mimeType: string): string => {
  if (mimeType.startsWith('image/')) return 'success'
  if (mimeType.includes('pdf')) return 'danger'
  if (mimeType.includes('word')) return 'primary'
  if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return 'success'
  if (mimeType.includes('powerpoint') || mimeType.includes('presentation')) return 'warning'
  if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('7z')) return 'info'
  return ''
}

/**
 * 从 Content-Disposition 响应头解析文件名
 * @param contentDisposition Content-Disposition 响应头值
 * @returns 解析出的文件名
 */
export const parseFilenameFromHeader = (contentDisposition: string | null): string | null => {
  if (!contentDisposition) return null

  // 尝试匹配 filename*=UTF-8''xxx 格式
  const utf8Match = contentDisposition.match(/filename\*=UTF-8''(.+)/)
  if (utf8Match) {
    return decodeURIComponent(utf8Match[1])
  }

  // 尝试匹配 filename="xxx" 格式
  const normalMatch = contentDisposition.match(/filename="?(.+?)"?$/)
  if (normalMatch) {
    return normalMatch[1]
  }

  return null
}

/**
 * 触发浏览器下载文件
 * @param blob 文件 Blob 对象
 * @param filename 文件名
 */
export const downloadBlob = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}

/**
 * 获取文件扩展名
 * @param filename 文件名
 * @returns 扩展名（不含点），如 "pdf"
 */
export const getFileExtension = (filename: string): string => {
  const lastDot = filename.lastIndexOf('.')
  return lastDot === -1 ? '' : filename.substring(lastDot + 1).toLowerCase()
}

/**
 * 校验文件类型是否允许
 * @param file 文件对象
 * @param allowedTypes 允许的 MIME 类型数组
 * @returns 是否允许
 */
export const isFileTypeAllowed = (file: File, allowedTypes: string[]): boolean => {
  return allowedTypes.includes(file.type)
}

/**
 * 校验文件大小是否超限
 * @param file 文件对象
 * @param maxSizeInMB 最大大小（MB）
 * @returns 是否超限
 */
export const isFileSizeExceeded = (file: File, maxSizeInMB: number): boolean => {
  return file.size > maxSizeInMB * 1024 * 1024
}
