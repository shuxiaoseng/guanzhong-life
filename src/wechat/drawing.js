export const palette = {
  background: '#f6eddf',
  panel: '#fff8ec',
  ink: '#302219',
  muted: '#6f5847',
  red: '#812e25',
  deep: '#6a241d',
  rule: '#b19570',
  light: '#d8c4a6',
  selected: '#eed4c7',
  gold: '#d6ac6f',
  green: '#3c6349',
}

const family = '"Songti SC", "Noto Serif CJK SC", SimSun, serif'

export function createDrawing(context) {
  function fill(x, y, width, height, color) {
    context.fillStyle = color
    context.fillRect(x, y, width, height)
  }

  function border(x, y, width, height, color = palette.rule) {
    context.strokeStyle = color
    context.lineWidth = 1
    context.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1)
  }

  function font(size, bold) {
    context.font = `${bold ? 'bold' : 'normal'} ${size}px ${family}`
  }

  function text(value, x, y, size, color = palette.ink, bold = false, align = 'left') {
    font(size, bold)
    context.textAlign = align
    context.textBaseline = 'top'
    context.fillStyle = color
    context.fillText(String(value), x, y)
  }

  function wrap(value, width, size, bold = false) {
    font(size, bold)
    const lines = []
    const closing = '，。！？；：、）》】」”'
    for (const paragraph of value.split('\n')) {
      let line = ''
      for (const character of paragraph) {
        if (line && !closing.includes(character) && context.measureText(line + character).width > width) {
          lines.push(line)
          line = character
        } else {
          line += character
        }
      }
      lines.push(line)
    }
    return lines
  }

  function paragraph(value, x, y, width, size = 16, color = palette.ink, lineHeight = size + 8) {
    const lines = wrap(value, width, size)
    lines.forEach((line, index) => text(line, x, y + index * lineHeight, size, color))
    return lines.length * lineHeight
  }

  function fade(x, y, width, height, from, to, horizontal = false) {
    const endX = horizontal ? x + width : x
    const endY = horizontal ? y : y + height
    const gradient = context.createLinearGradient(x, y, endX, endY)
    gradient.addColorStop(0, from)
    gradient.addColorStop(1, to)
    fill(x, y, width, height, gradient)
  }

  function cover(image, x, y, width, height) {
    const scale = Math.max(width / image.width, height / image.height)
    const sw = width / scale
    const sh = height / scale
    context.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, x, y, width, height)
  }

  return { fill, border, text, paragraph, wrap, cover, fade }
}
