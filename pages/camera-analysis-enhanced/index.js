// 页面辅助方法
const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  if (diff < 60000) { // 1分钟内
    return '刚刚'
  } else if (diff < 3600000) { // 1小时内
    return `${Math.floor(diff / 60000)}分钟前`
  } else if (diff < 86400000) { // 1天内
    return `${Math.floor(diff / 3600000)}小时前`
  } else {
    return `${date.getMonth() + 1}/${date.getDate()}`
  }
}

const getModeDisplayName = (mode) => {
  const names = {
    'cloud': '云端',
    'local': '本地',
    'simulator': '模拟器'
  }
  return names[mode] || mode
}

module.exports = {
  formatTime,
  getModeDisplayName
}
