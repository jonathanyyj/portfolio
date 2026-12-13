function element(tag, className, label) {
  const item = document.createElement(tag)
  item.className = className
  if (label !== undefined) item.textContent = label
  return item
}

function setUpChart(figure, views) {
  const plot = figure.querySelector('.plot')
  const controls = figure.querySelector('.toggle')
  const buttons = [...controls.children]
  const rows = [...figure.closest('article').querySelectorAll('tbody tr')]

  function render(viewIndex) {
    const view = views[viewIndex]
    const ticks = view.ticks
    const low = ticks[0]
    const high = ticks[ticks.length - 1]
    const position = value => (value - low) * 100 / (high - low) + '%'
    plot.replaceChildren()
    plot.style.setProperty('--grid', 100 / (ticks.length - 1) + '%')
    const shown = view.coffee ? rows.filter(row => row.cells[0].textContent === view.coffee) : rows
    plot.style.gridTemplateRows = 'repeat(' + shown.length + ', 1fr) auto'
    const description = [figure.querySelector('h3').textContent, buttons[viewIndex].textContent]

    for (const row of shown) {
      const name = view.diverging
        ? row.cells[0].textContent + ' · ' + row.cells[1].textContent
        : row.cells[0].textContent
      const cell = row.cells[view.column]
      const value = cell.firstChild.textContent
      const interval = cell.querySelector('small')
      const track = element('span', 'track')
      const number = parseFloat(value.replace('−', '-'))
      track.style.setProperty('--pos', position(number))
      if (view.diverging) {
        track.style.setProperty('--start', position(Math.min(0, number)))
        track.style.setProperty('--size', Math.abs(number) * 100 / (high - low) + '%')
      }
      track.append(element('span', 'bar'))
      if (interval) {
        const [from, to] = interval.textContent.split('–').map(parseFloat)
        const range = element('span', 'range')
        range.style.setProperty('--start', position(from))
        range.style.setProperty('--length', (to - from) * 100 / (high - low) + '%')
        track.append(range)
        description.push(name + ' ' + value + ', 95% confidence interval ' + interval.textContent)
      } else {
        track.append(element('span', 'dot'))
        description.push(name + ' ' + value)
      }
      plot.append(element('span', 'label', name), track, element('span', 'value', value))
    }
    const axis = element('div', 'ticks')
    ticks.forEach(tick => axis.append(element('span', '', String(tick).replace('-', '−') + view.suffix)))
    plot.append(axis)
    plot.setAttribute('aria-label', description.join('. '))
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === viewIndex)))
    if (view.note) figure.querySelector('.note').textContent = view.note
  }

  buttons.forEach((button, i) => button.addEventListener('click', () => render(i)))
  render(0)
  controls.hidden = false
}

setUpChart(document.querySelector('.salary'), [
  { column: 1, ticks: [0, 10, 20, 30, 40], suffix: '%' },
  { column: 2, ticks: [0, 10, 20, 30, 40], suffix: '%' }
])

setUpChart(document.querySelector('.music'), [
  { column: 1, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1], suffix: '', note: 'Valence measures how positive a song sounds, from 0 to 1.' },
  { column: 2, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1], suffix: '', note: 'Energy measures perceived intensity, from 0 to 1.' }
])

const reactionView = { column: 2, ticks: [-15, -10, -5, 0, 5], suffix: '%', diverging: true }
setUpChart(document.querySelector('.reaction'), [
  reactionView,
  { ...reactionView, coffee: 'Decaf' },
  { ...reactionView, coffee: 'Regular' }
])
