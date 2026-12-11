// Nav behaviour, hover and scroll effects, and the hero background.
// Everything here is an enhancement: the page reads fine without it.
(() => {
  // Highlight the nav link for the section currently in view.
  const links = new Map(
    [...document.querySelectorAll('.nav nav a[href^="#"]')].map((a) => [
      a.getAttribute('href').slice(1),
      a,
    ]),
  )

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          for (const [id, link] of links) {
            const current = id === entry.target.id
            link.classList.toggle('current', current)
            if (current) link.setAttribute('aria-current', 'true')
            else link.removeAttribute('aria-current')
          }
        }
      },
      // A thin band a third of the way down the viewport.
      { rootMargin: '-35% 0px -60% 0px' },
    )
    for (const id of links.keys()) {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    }
    // The hero has no nav link, so reaching it clears the highlight.
    const hero = document.getElementById('top')
    if (hero) observer.observe(hero)
  }

  // Mobile menu: the hamburger button opens a full-width panel of links.
  const header = document.querySelector('.nav')
  const toggle = document.querySelector('.nav-toggle')
  const menu = document.getElementById('nav-menu')
  if (header && toggle && menu) {
    toggle.hidden = false
    header.classList.add('has-toggle')

    const closeMenu = () => {
      if (menu.classList.contains('active')) {
        // The menu stays visible for its 0.3s slide-out; inert keeps its links
        // unfocusable during that window. CSS visibility takes over afterwards.
        menu.inert = true
        setTimeout(() => {
          menu.inert = false
        }, 350)
      }
      menu.classList.remove('active')
      toggle.setAttribute('aria-expanded', 'false')
      document.documentElement.classList.remove('menu-open')
    }

    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('active')
      toggle.setAttribute('aria-expanded', String(open))
      // styles.css parks the name in the header while the menu covers the hero
      document.documentElement.classList.toggle('menu-open', open)
    })

    // Close when a link is chosen, on Escape, and when keyboard focus leaves
    // the header, so focus never lands on content hidden behind the menu.
    for (const link of menu.querySelectorAll('a')) {
      link.addEventListener('click', closeMenu)
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('active')) {
        closeMenu()
        toggle.focus()
      }
    })
    header.addEventListener('focusout', (e) => {
      if (e.relatedTarget && !header.contains(e.relatedTarget)) closeMenu()
    })
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // The nav bar is clear while the hero is behind it and frosted after that.
  if (header) {
    const setAtTop = () => header.classList.toggle('at-top', window.scrollY < 8)
    setAtTop()
    window.addEventListener('scroll', setAtTop, { passive: true })
  }

  // The name starts above the hero headline, over the hidden copy in the h1,
  // and docks into the header as the page scrolls. The movement itself is CSS
  // (position: sticky), so it stays locked to the scroll. This only measures
  // where the name starts and, over the last stretch before it docks, how far
  // along it is, which styles.css turns into its size, spacing and colour.
  const dock = document.querySelector('.name-dock')
  const slot = document.querySelector('.h1-name')
  if (dock && slot) {
    const root = document.documentElement
    let travel = 0
    let shown = -1

    const update = () => {
      const range = Math.min(travel, 140) || 1
      const t = Math.min(1, Math.max(0, (window.scrollY - (travel - range)) / range))
      if (t === shown) return
      shown = t
      // ease in and out, so the change starts and settles gently
      dock.style.setProperty('--dock', (t * t * (3 - 2 * t)).toFixed(3))
      root.classList.toggle('name-docked', t === 1)
    }

    const measure = () => {
      // offsetTop ignores transforms, so the hero's entrance animation can't skew it
      let middle = slot.offsetHeight / 2
      for (let el = slot; el; el = el.offsetParent) middle += el.offsetTop
      travel = Math.max(0, Math.round(middle - dock.offsetHeight / 2))
      dock.style.setProperty('--name-y', `${travel}px`)
      shown = -1
      update()
    }

    measure()
    root.classList.add('name-flies')
    window.addEventListener('scroll', update, { passive: true })
    // the headline moves when the window resizes or the web fonts arrive
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(slot.closest('.hero'))
    else window.addEventListener('resize', measure)
    if (document.fonts) document.fonts.ready.then(measure)
  }

  // Hover arrow on buttons and card links.
  const SVG = 'http://www.w3.org/2000/svg'
  for (const link of document.querySelectorAll('.btn, .card-links a')) {
    const svg = document.createElementNS(SVG, 'svg')
    svg.setAttribute('class', 'arrow')
    svg.setAttribute('width', '10')
    svg.setAttribute('height', '10')
    svg.setAttribute('viewBox', '0 0 10 10')
    svg.setAttribute('aria-hidden', 'true')
    for (const [cls, d] of [
      ['arrow-line', 'M0 5h7'],
      ['arrow-tip', 'M1 1l4 4-4 4'],
    ]) {
      const path = document.createElementNS(SVG, 'path')
      path.setAttribute('class', cls)
      path.setAttribute('d', d)
      svg.append(path)
    }
    link.append(svg)
  }

  // Cards glow under the pointer: pass its position to CSS.
  document.addEventListener(
    'pointermove',
    (e) => {
      const card = e.target instanceof Element && e.target.closest('.card, .quote')
      if (!card) return
      const box = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${e.clientX - box.left}px`)
      card.style.setProperty('--my', `${e.clientY - box.top}px`)
    },
    { passive: true },
  )

  // Scroll reveal. Only elements still below the fold are hidden, so nothing
  // already on screen flickers, and the classes come off once each has settled.
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const targets = document.querySelectorAll(
      '.section-head, .sub, .card, .depth > li, .breadth-grid > div, .principles > div, ' +
        '.quote-lead, .quotes, .interests > div, .contact .actions',
    )
    const revealer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const el = entry.target
          revealer.unobserve(el)
          el.classList.add('in')
          const delay = parseFloat(el.style.getPropertyValue('--delay')) || 0
          setTimeout(
            () => {
              el.classList.remove('reveal', 'in')
              el.style.removeProperty('--delay')
            },
            800 + delay * 1000,
          )
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    for (const el of targets) {
      if (el.getBoundingClientRect().top < window.innerHeight) continue
      // stagger siblings that arrive together
      const order = [...el.parentElement.children].indexOf(el)
      el.style.setProperty('--delay', `${Math.min(order, 5) * 0.07}s`)
      el.classList.add('reveal')
      revealer.observe(el)
    }
  }

  // Testimonials row: it scrolls sideways on its own (swipe, trackpad, arrow
  // keys). The buttons move it one card at a time and switch off at each end.
  const row = document.querySelector('.quotes')
  const rowNav = document.querySelector('.quotes-nav')
  if (row && rowNav) {
    const buttons = [...rowNav.querySelectorAll('button')]
    const setEnds = () => {
      const max = row.scrollWidth - row.clientWidth
      for (const button of buttons) {
        button.disabled =
          button.dataset.dir === '-1' ? row.scrollLeft <= 2 : row.scrollLeft >= max - 2
      }
    }
    for (const button of buttons) {
      button.addEventListener('click', () => {
        const card = row.querySelector('.quote')
        const step = card.offsetWidth + parseFloat(getComputedStyle(row).columnGap || 0)
        row.scrollBy({
          left: step * Number(button.dataset.dir),
          behavior: reducedMotion ? 'auto' : 'smooth',
        })
      })
    }
    row.addEventListener('scroll', setEnds, { passive: true })
    window.addEventListener('resize', setEnds)
    setEnds()
    rowNav.hidden = false
  }

  for (const canvas of document.querySelectorAll('canvas.wash')) {
    startGradient(canvas, reducedMotion)
  }

  // Keep the footer year current.
  const year = document.getElementById('year')
  if (year) year.textContent = String(new Date().getFullYear())
})()

// Hero and testimonial bands: a slow wash of colour drawn in WebGL. Without WebGL the
// CSS gradient behind the canvas stays as it is.
function startGradient(canvas, still) {
  if (!canvas) return
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false })
  if (!gl) return

  const vertex = `
    attribute vec2 p;
    void main() { gl_Position = vec4(p, 0.0, 1.0); }`
  // Two rounds of sine warping bend the coordinates, then three slow waves
  // blend the palette. A pinch of noise at the end hides colour banding.
  const fragment = `
    precision mediump float;
    uniform vec2 res;
    uniform float t;
    void main() {
      vec2 uv = gl_FragCoord.xy / res;
      vec2 p = uv * vec2(res.x / res.y, 1.0) * vec2(0.9, 1.5);
      p += 0.38 * vec2(sin(p.y * 2.1 + t * 1.3), cos(p.x * 1.7 - t));
      p += 0.24 * vec2(sin(p.y * 3.3 - t * 0.7 + 1.7), cos(p.x * 2.9 + t * 1.1 + 4.0));
      float a = 0.5 + 0.5 * sin(p.x * 1.8 + p.y * 1.2 + t);
      float b = 0.5 + 0.5 * sin(p.x * -1.1 + p.y * 2.6 - t * 1.4 + 2.0);
      float c = 0.5 + 0.5 * sin(p.x * 2.7 - p.y * 0.8 + t * 0.8 + 5.0);
      vec3 col = vec3(0.035, 0.150, 0.215);
      col = mix(col, vec3(0.055, 0.440, 0.350), smoothstep(0.15, 0.90, a));
      col = mix(col, vec3(0.160, 0.250, 0.660), smoothstep(0.35, 0.95, b) * 0.9);
      col = mix(col, vec3(0.380, 0.250, 0.780), smoothstep(0.55, 1.00, c) * 0.8);
      col = mix(col, vec3(0.420, 0.820, 0.690), smoothstep(0.80, 1.00, a * b) * 0.55);
      col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
      gl_FragColor = vec4(col, 1.0);
    }`

  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
  gl.useProgram(program)

  // one triangle that covers the whole canvas
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
  const uRes = gl.getUniformLocation(program, 'res')
  const uTime = gl.getUniformLocation(program, 't')

  // The picture is all soft blends, so half resolution is plenty.
  const resize = () => {
    const w = Math.max(1, Math.round(canvas.clientWidth / 2))
    const h = Math.max(1, Math.round(canvas.clientHeight / 2))
    if (canvas.width === w && canvas.height === h) return false
    canvas.width = w
    canvas.height = h
    gl.viewport(0, 0, w, h)
    return true
  }

  // Start from a different point each visit.
  const offset = Math.random() * 100
  const draw = (ms) => {
    gl.uniform2f(uRes, canvas.width, canvas.height)
    gl.uniform1f(uTime, offset + ms * 0.00016)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  resize()
  draw(0)
  canvas.classList.add('ready')

  if (still) {
    // Reduced motion: a single frame, redrawn only when the size changes.
    window.addEventListener('resize', () => resize() && draw(0))
    return
  }

  // Animate only while the hero is on screen and the tab is visible.
  let onScreen = true
  let frame = 0
  const tick = (ms) => {
    frame = 0
    resize()
    draw(ms)
    schedule()
  }
  const schedule = () => {
    if (!frame && onScreen && !document.hidden) frame = requestAnimationFrame(tick)
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      schedule()
    }).observe(canvas)
  }
  document.addEventListener('visibilitychange', schedule)
  schedule()
}
