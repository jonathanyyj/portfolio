(() => {
  const canvas = document.getElementById('ocean')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const width = 830, height = 490
  canvas.width = width * 2
  canvas.height = height * 2
  ctx.scale(2, 2)
  const bell = (x, center, spread) => Math.exp(-Math.pow((x - center) / spread, 2))
  const clamp = x => Math.max(0, Math.min(1, x))
  const smooth = x => (3 - 2 * clamp(x)) * clamp(x) ** 2

  const sun = ctx.createLinearGradient(0, 62, 0, 214)
  sun.addColorStop(0, '#ff7842')
  sun.addColorStop(1, '#ffb068')
  ctx.fillStyle = sun
  ctx.beginPath()
  ctx.arc(539, 149, 80, 0, 2 * Math.PI)
  ctx.fill()

  function ridge(rows, spacing, profile, color, size, fade) {
    for (let i = 0; i < rows; i++) {
      const z = i / (rows - 1)
      const depth = fade(z)
      ctx.fillStyle = color
      for (let j = -22; j < width / spacing + 22; j++) {
        const x = j * spacing + z * 69 + 9 * Math.sin(4 * z + j / 17)
        const y = profile(x, z)
        const edge = smooth((x - 14) / 194) * smooth((width - x) / 115) * smooth((467 - y) / 55)
        if (edge * depth < .006) continue
        ctx.globalAlpha = edge * depth
        ctx.beginPath()
        ctx.arc(x, y, size * (.75 + edge / 4), 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  ridge(44, 5.4, (x, z) => 274 + 66*z - 113*bell(x, 670 + z*113, 132)
    - 53*bell(x, 460 - 110*z, 97) - 38*bell(x, 165 + z*37, 102),
    '#548df3', 1.06, z => .74 * (1 - smooth(z)))
  ridge(74, 5.1, (x, z) => 323 + z*70 - (192-86*z)*bell(x, 299+139*z, 125+60*z)
    - (76+32*z)*bell(x, 760+68*z, 163) + 13*Math.sin(x*.013 + 3*z),
    '#175ae6', 1.34, z => .94 * (1 - smooth((z-.18) / .82)))
  ridge(50, 5.2, (x, z) => 347 + z*99 - (97-47*z)*bell(x, 170+220*z, 128)
    - (85+36*z)*bell(x, 632+56*z, 185) + 15*Math.sin(.011*x+5*z),
    '#4883fa', 1.28, z => .86 * (1 - smooth((z-.32)/.68)))
  ridge(68, 5, (x, z) => 397 + 61*z - (152-37*z)*bell(x, 559-148*z, 155+67*z)
    - (73-35*z)*bell(x, 126+50*z, 141) + 20*Math.cos(x*.014+z*4.5),
    '#0039bd', 1.36, z => (1 - smooth((z-.35)/.65)))
  ctx.globalAlpha = 1
})()
