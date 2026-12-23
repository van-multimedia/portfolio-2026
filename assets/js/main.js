/**
* Template Name: Personal
* Updated: Mar 10 2023 with Bootstrap v5.2.3
* Template URL: https://bootstrapmade.com/personal-free-resume-bootstrap-template/
* Author: BootstrapMade.com
* License: https://bootstrapmade.com/license/
*/
(function() {
  "use strict";

  /**
   * Easy selector helper function
   */
  const select = (el, all = false) => {
    el = el.trim()
    if (all) {
      return [...document.querySelectorAll(el)]
    } else {
      return document.querySelector(el)
    }
  }

  /**
   * Easy event listener function
   */
  const on = (type, el, listener, all = false) => {
    let selectEl = select(el, all)

    if (selectEl) {
      if (all) {
        selectEl.forEach(e => e.addEventListener(type, listener))
      } else {
        selectEl.addEventListener(type, listener)
      }
    }
  }

  const video = select('.back-video')
  const motion = select('#motion')
  if (video && motion) {
    function play() {
      if (!video.src) video.src = 'assets/intro.webm'
      video.play().catch(() => { motion.textContent = 'Play Video' })
    }
    video.onplay = () => { motion.textContent = 'Pause Video' }
    video.onpause = () => { motion.textContent = 'Play Video' }
    motion.onclick = () => video.paused ? play() : video.pause()
    if (navigator.connection?.saveData || matchMedia('(prefers-reduced-motion: reduce)').matches) motion.textContent = 'Play Video'
    else play()
  }
  const covers = select('.brand-lightbox:not([hidden])', true)
  select('[data-open]', true).forEach(button => {
    const cover = covers.find(link => link.dataset.gallery === button.dataset.open)
    button.setAttribute('aria-label', 'View ' + cover.querySelector('h4').textContent)
    button.onclick = () => cover.click()
  })
  const links = select('#navbar .nav-link', true)
  if (links.length) {
    const targets = links.map(link => select(link.hash))
    let current = -1
    function updateNavigation() {
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const marker = 64 + window.innerHeight * 0.2
      let index = targets.length - 1
      while (!atEnd && index > 0 && targets[index].getBoundingClientRect().top > marker) index--
      if (index === current) return
      current = index
      links.forEach((link, i) => {
        link.classList.toggle('active', i === index)
        if (i === index) link.setAttribute('aria-current', 'location')
        else link.removeAttribute('aria-current')
      })
    }
    window.addEventListener('scroll', updateNavigation, { passive: true })
    window.addEventListener('resize', updateNavigation)
    window.addEventListener('load', updateNavigation)
    updateNavigation()
  }

  /**
   * Skills animation
   */
  let skilsContent = select('.skills-content');
  if (skilsContent) {
    new Waypoint({
      element: skilsContent,
      offset: '80%',
      handler: function(direction) {
        let progress = select('.progress .progress-bar', true);
        progress.forEach((el) => {
          el.style.width = el.getAttribute('aria-valuenow') + '%'
        });
      }
    })
  }

  /**
   * Testimonials slider
   */
  new Swiper('.testimonials-slider', {
    speed: 600,
    loop: true,
    autoplay: {
      delay: 5000,
      disableOnInteraction: false
    },
    slidesPerView: 'auto',
    pagination: {
      el: '.swiper-pagination',
      type: 'bullets',
      clickable: true
    },
    breakpoints: {
      320: {
        slidesPerView: 1,
        spaceBetween: 20
      },

      1200: {
        slidesPerView: 3,
        spaceBetween: 20
      }
    }
  });

  /**
   * Porfolio isotope and filter
   */
  window.addEventListener('load', () => {
    let portfolioContainer = select('.portfolio-container');
    if (portfolioContainer) {
      let portfolioIsotope = new Isotope(portfolioContainer, {
        itemSelector: '.portfolio-item',
        filter: '.notable',
        layoutMode: 'masonry', masonry: { columnWidth: '.grid-unit', percentPosition: true }, percentPosition: true
      });
  
      let portfolioFilters = select('#portfolio-flters button', true);
  
      portfolioFilters.forEach(button => button.setAttribute('aria-pressed', button.classList.contains('filter-active')))
      on('click', '#portfolio-flters button', function(e) {
        e.preventDefault();
        portfolioFilters.forEach(function(el) {
          el.classList.remove('filter-active');
          el.setAttribute('aria-pressed','false');
        });
        this.classList.add('filter-active');
        this.setAttribute('aria-pressed','true');
  
        portfolioIsotope.arrange({
          filter: this.getAttribute('data-filter')
        });
      }, true);
    }
  });

  /**
   * Initiate portfolio lightbox 
   */
  const board = select('#brand-board')
  if (board) {
    const art = board.querySelector('.board-art')
    const gallery = GLightbox({ elements: [], closeEffect: 'none' })
    const aliases = {
      'archive-21':'rabid', 'archive-18':'on-the-job', 'archive-17':'a-girl-and-a-guy',
      'archive-19':'folklore', 'archive-20':'sa-haba-ng-gabi',
      'spartan-investment-group-rockies-portfolio':'rockies',
      'passive-income-pilots-podcast-promotion':'passive-income-pilots',
      'look-up-1':'dont-look-up', 'look-up-2':'dont-look-up-2'
    }
    const byHash = new Map()
    for (const cover of covers) {
      const key = cover.dataset.gallery
      const slug = aliases[key] || (key.startsWith('archive-')
        ? cover.querySelector('h4').textContent.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
        : key)
      cover.dataset.hash = '#' + (byHash.has('#' + slug) ? slug + '-' + key : slug)
      byHash.set(cover.dataset.hash, cover)
    }
    let returnHash = '#portfolio'
    function followProject() {
      const cover = byHash.get(location.hash)
      if (cover && !board.open) cover.click()
      else if (!cover && board.open) closeOverview()
    }
    window.addEventListener('hashchange', followProject)
    window.addEventListener('load', followProject)
    let selected
    let closing = false
    let signal
    const frames = [
      {clipPath:'inset(49.85% 49%)', filter:'brightness(4)', opacity:0},
      {clipPath:'inset(49.7% 46%)', filter:'brightness(4)', opacity:1, offset:.12},
      {clipPath:'inset(49.6% 0)', filter:'brightness(3)', offset:.34},
      {clipPath:'inset(43% 0)', filter:'brightness(1.8)', offset:.46},
      {clipPath:'inset(0)', filter:'brightness(1.15)', offset:.8},
      {clipPath:'inset(0)', filter:'brightness(1)', opacity:1}
    ]
    function openOverview() {
      board.showModal()
      if (!quietMotion.matches) signal = board.animate(frames, {duration:480})
    }
    async function closeOverview(afterClose) {
      if (closing || !board.open) return
      closing = true
      signal?.cancel()
      if (!quietMotion.matches) {
        signal = board.animate(frames, {duration:330, direction:'reverse', fill:'forwards'})
        await signal.finished.catch(() => {})
      }
      if (!afterClose && byHash.has(location.hash)) {
        history.replaceState(null, '', location.pathname + location.search + returnHash)
      }
      board.close()
      if (art.classList.contains("video-view")) art.replaceChildren()
      signal?.cancel()
      closing = false
      afterClose?.()
    }
    function dismiss(event) {
      event.preventDefault()
      closeOverview()
    }
    board.addEventListener('cancel', dismiss)
    board.querySelector('form[method=dialog]').addEventListener('submit', dismiss)
    board.addEventListener('click', event => {
      if (event.target !== board) return
      const rect = board.getBoundingClientRect()
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) closeOverview()
    })

    // Find the largest common image height that fits the available rows.
    function fitArtwork() {
      if (board.classList.contains('rockies') || art.classList.contains('video-view')) return
      const items = [...art.children]
      const gap = parseFloat(getComputedStyle(art).gap)
      let low = 0
      let high = art.clientHeight
      while (high - low > 0.25) {
        const height = (low + high) / 2
        let rows = 1
        let width = 0
        for (const item of items) {
          const size = height * item.dataset.ratio
          if (size > art.clientWidth) { rows = Infinity; break }
          if (width + size > art.clientWidth - 1) {
            rows++
            width = 0
          }
          width += size + gap
        }
        if (rows * height + (rows - 1) * gap <= art.clientHeight) low = height
        else high = height
      }
      items.forEach(item => {
        item.style.width = Math.floor(low * item.dataset.ratio) + 'px'
        item.style.height = Math.floor(low) + 'px'
      })
    }

    new ResizeObserver(fitArtwork).observe(art)
    gallery.on('close', () => {
      openOverview()
      selected.focus()
    })

    on('click', '.brand-lightbox:not([hidden])', function(event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return
      event.preventDefault()
      if (location.hash !== this.dataset.hash) {
        returnHash = location.hash
        history.replaceState(null, '', this.dataset.hash)
      } else {
        returnHash = '#portfolio'
        document.getElementById('portfolio').scrollIntoView({behavior:'instant'})
      }
      const name = this.querySelector('h4').textContent
      const links = [...this.parentElement.querySelectorAll('.brand-lightbox')]
      board.querySelector('h2').textContent = name
      board.querySelector('p').textContent = this.querySelector('p').textContent
      const notes = board.querySelector('#project-notes')
      board.classList.toggle('rockies', this.dataset.gallery === 'spartan-investment-group-rockies-portfolio')
      notes.replaceChildren()
      if (this.dataset.notes) {
        const copy = document.createElement('div')
        copy.textContent = this.dataset.notes
        notes.append(copy)
      }
      const tools = document.getElementById('tools-' + this.dataset.gallery)
      const reels = document.getElementById('reels-' + this.dataset.gallery)
      if (tools) {
        notes.append(tools.content.cloneNode(true))
      } else if (!reels) {
        const key = this.dataset.gallery
        const badges = document.createElement('div')
        badges.className = 'tools'
        const names = this.href.includes('youtube.com/embed/') ? ['Premiere Pro','After Effects'] :
          key.startsWith('we-level-up') || key.startsWith('homehope') ? ['Photoshop','Canva'] :
          key.startsWith('spartan') || key.startsWith('freeup') ? ['Canva','Gemini'] :
          ['Photoshop','Illustrator']
        const skills = select('.service-body li', true)
        names.forEach(name => {
          const skill = skills.find(item => item.textContent.trim() === name)
          if (!skill) return
          const badge = document.createElement('span')
          badge.append(skill.querySelector('img').cloneNode(), name)
          badges.append(badge)
        })
        notes.append(badges)
      }
      const isVideo = this.href.includes('youtube.com/embed/')
      art.replaceChildren()
      art.classList.toggle('video-view', isVideo || !!reels)
      art.classList.toggle('reel-view', !!reels)
      const hasPoster = isVideo && this.closest('.portfolio-item').classList.contains('filter-web')
      art.classList.toggle('with-poster', hasPoster)
      if (reels) {
        art.append(reels.content.cloneNode(true))
        art.scrollTop = 0
        openOverview()
        return
      }
      if (isVideo) {
        if (hasPoster) {
          const poster = this.querySelector('img').cloneNode()
          poster.alt = name + ' poster'
          poster.loading = 'eager'
          art.append(poster)
        }
        const id = new URL(this.href).pathname.split('/').pop()
        const player = document.createElement('iframe')
        const embed = new URL('https://www.youtube-nocookie.com/embed/' + id)
        embed.searchParams.set('playsinline', '1')
        if (location.protocol === 'https:' || location.protocol === 'http:') {
          embed.searchParams.set('origin', location.origin)
        }
        player.title = name + (hasPoster ? ' trailer' : '')
        player.allow = 'encrypted-media; picture-in-picture; fullscreen'
        player.allowFullscreen = true
        player.referrerPolicy = 'strict-origin-when-cross-origin'
        player.src = embed.href
        const fallback = document.createElement('a')
        fallback.href = 'https://youtu.be/' + id
        fallback.target = '_blank'
        fallback.rel = 'noopener'
        fallback.textContent = 'Watch on YouTube ↗'
        const frame = document.createElement('div')
        frame.className = 'video-frame'
        frame.classList.toggle('portrait-video', this.classList.contains('portrait-video'))
        frame.append(player, fallback)
        art.append(frame)
        openOverview()
        return
      }
      gallery.setElements(links.map(link => ({ href: link.href, type: 'image' })))
      links.forEach((link, index) => {
        const button = document.createElement('button')
        button.dataset.ratio = link.dataset.ratio
        const image = new Image()
        image.src = link.href
        image.alt = name + ', image ' + (index + 1) + ' of ' + links.length
        button.append(image)
        button.onclick = () => {
          if (closing) return
          selected = button
          closeOverview(() => gallery.openAt(index))
        }
        art.append(button)
      })
      openOverview()
      fitArtwork()
    }, true)
  }

  const portfolioLightbox = GLightbox({
    selector: '.portfolio-lightbox'
  });


  /**
   * Initiate portfolio details lightbox 
   */
  const portfolioDetailsLightbox = GLightbox({
    selector: '.portfolio-details-lightbox',
    width: '90%',
    height: '90vh'
  });

  /**
   * Portfolio details slider
   */
  new Swiper('.portfolio-details-slider', {
    speed: 400,
    loop: true,
    autoplay: {
      delay: 5000,
      disableOnInteraction: false
    },
    pagination: {
      el: '.swiper-pagination',
      type: 'bullets',
      clickable: true
    }
  });

  /**
   * Initiate Pure Counter 
   */
  new PureCounter();

})()

const manilaClock = document.getElementById('manila')
if (manilaClock) {
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit'
  })
  function showManilaTime() {
    manilaClock.textContent = 'Manila · ' + time.format(new Date())
    document.getElementById('contact-clock').textContent = manilaClock.textContent
  }
  showManilaTime()
  setInterval(showManilaTime, 15000)
}

// Resolve a brief stream of digits into the original, accessible statistics.
const facts = document.querySelector('.facts')
const quietMotion = matchMedia('(prefers-reduced-motion: reduce)')
if (facts && !quietMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return
    if (quietMotion.matches) return
    facts.querySelectorAll('b').forEach((number, column) => {
      clearInterval(number._timer)
      const value = number.dataset.value ||= number.textContent
      const visible = document.createElement('span')
      visible.setAttribute('aria-hidden', 'true')
      const label = document.createElement('span')
      label.className = 'visually-hidden'
      label.textContent = value
      number.replaceChildren(label, visible)
      number.classList.add('decoding')
      const start = performance.now()
      const timer = number._timer = setInterval(() => {
        const elapsed = performance.now() - start
        if (quietMotion.matches || elapsed > 900 + column * 150) {
          clearInterval(timer)
          number.classList.remove('decoding')
          number.textContent = value
          return
        }
        visible.textContent = value.replace(/\d/g, (digit, i) =>
          elapsed > 640 + column * 150 + i * 110 ? digit : Math.floor(Math.random() * 10))
      }, 65)
    })
  }, { threshold: .25 })
  observer.observe(facts)
}

if (!quietMotion.matches) {
  // Queue adjacent periods without making a visitor wait through offscreen jobs.
  let nextPeriod = 0
  const reveal = new IntersectionObserver(entries => {
    const now = performance.now()
    for (const entry of entries.sort((a,b) => a.boundingClientRect.top - b.boundingClientRect.top)) {
      const item = entry.target
      if (entry.isIntersecting && !item.classList.contains('arrived')) {
        const delay = Math.min(480, Math.max(0, nextPeriod - now))
        item.style.animationDelay = delay + 'ms'
        item.classList.add('arrived')
        nextPeriod = now + delay + 150
      } else if (!entry.isIntersecting && entry.boundingClientRect.top >= innerHeight) {
        item.classList.remove('arrived')
      }
    }
  })
  document.querySelectorAll('.resume article').forEach(item => reveal.observe(item))

  const contact = document.querySelector('#contact')
  if (contact) {
    const parts = contact.querySelectorAll('.section-title, .bio, .contact-info, #inquiry > *')
    parts.forEach((part,index) => {
      part.classList.add('contact-part')
      part.style.setProperty('--order', index)
    })
    new IntersectionObserver(([entry]) => {
      contact.classList.toggle('in-view', entry.isIntersecting)
    }, {threshold:.08}).observe(contact)
  }
}

const inquiry = document.querySelector('#inquiry')
if (inquiry) {
  const feedback = inquiry.querySelector('[role=status]')
  const address = 'van.editor09@gmail.com'
  function message() {
    const data = new FormData(inquiry)
    return [
      data.get('message'), '',
      data.get('name') + ' <' + data.get('email') + '>',
      data.get('company') && 'Company: ' + data.get('company'),
      data.get('budget') && 'Budget or salary: ' + data.get('budget')
    ].join('\n').trim()
  }
  const send = inquiry.querySelector('[type=submit]')
  const copy = inquiry.querySelector('#copy-message')
  inquiry.addEventListener('submit', async event => {
    event.preventDefault()
    if (send.disabled) return
    const data = new FormData(inquiry)
    send.disabled = copy.disabled = true
    send.textContent = 'Sending…'
    feedback.textContent = 'Sending your message…'
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 20000)
    try {
      const response = await fetch(inquiry.action, {
        method: 'POST', body: data, headers: { Accept: 'application/json' },
        signal: controller.signal
      })
      const result = await response.json()
      if (!response.ok || result.errors?.length) {
        feedback.textContent = result.errors?.map(error => error.message).join(' ') ||
          'Could not send your message. Please try again or email ' + address + '.'
        return
      }
      const current = new FormData(inquiry)
      if ([...data].every(([key, value]) => current.get(key) === value)) inquiry.reset()
      feedback.textContent = 'Thanks! Your message was sent to Van.'
    } catch {
      feedback.textContent = 'Delivery could not be confirmed. Your text is still here. You can copy it and email ' + address + '.'
    } finally {
      clearTimeout(timer)
      send.disabled = copy.disabled = false
      send.textContent = 'Send Message ↗'
    }
  })
  document.querySelector('#copy-message').onclick = async () => {
    if (!inquiry.reportValidity()) return
    try {
      await navigator.clipboard.writeText(message())
      feedback.textContent = 'Message copied. Paste it into an email to ' + address + '.'
    } catch {
      feedback.textContent = 'Select and copy your message below.'
      const text = document.createElement('textarea')
      text.readOnly = true
      text.value = message()
      feedback.append(text)
      text.select()
    }
  }
}
const contactInfo = document.querySelector('.contact-info')
if (contactInfo) {
  const compact = matchMedia('(max-width: 900px)')
  const syncInfo = () => { contactInfo.open = !compact.matches }
  compact.addEventListener('change', syncInfo)
  syncInfo()
}

const galleryReveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    entry.target.classList.toggle('revealed', entry.isIntersecting)
  }
})
document.querySelectorAll('.skill-gallery').forEach(grid => galleryReveal.observe(grid))

const industries = document.querySelector('.industry-cards')
if (industries) {
  // Match row spans to animated heights without changing reading order.
  const tileSizes = new ResizeObserver(entries => {
    const gap = parseFloat(getComputedStyle(industries).columnGap)
    for (const { target } of entries) {
      target.style.gridRowEnd = 'span ' + Math.ceil(target.getBoundingClientRect().height + gap)
    }
    industries.classList.add('masonry')
  })
  industries.querySelectorAll('article').forEach((card, index) => {
    tileSizes.observe(card, {box:'border-box'})
    card.style.setProperty('--index', index)
    card.style.setProperty('--photo', 'url("' + card.querySelector('img').src + '")')
    const button = card.querySelector('button')
    function expand(open) {
      card.classList.toggle('expanded', open)
      button.setAttribute('aria-expanded', String(open))
      card.querySelector('p').setAttribute('aria-hidden', String(!open))
    }
    expand(false)
    card.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') expand(true)
    })
    card.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse') expand(false)
    })
    card.addEventListener('click', event => {
      if (event.detail === 0 || event.pointerType !== 'mouse') expand(!card.classList.contains('expanded'))
    })
    button.addEventListener('keydown', event => {
      if (event.key === 'Escape') expand(false)
    })
  })
  industries.classList.add('waiting')
  new IntersectionObserver(([entry]) => {
    industries.classList.toggle('waiting', !entry.isIntersecting)
    industries.classList.toggle('entered', entry.isIntersecting)
  }).observe(industries)
}

// Only change automatic state on scroll. Manual toggles survive sibling layout changes.
const skillPanels = [...document.querySelectorAll('.service-list details')]
const manualPanels = new Set()
skillPanels.forEach(panel => {
  panel.querySelector('summary').addEventListener('click', () => manualPanels.add(panel))
})
// Keep the scroll target stable while following section links.
let navigating = false
let settleTimer
function settleSection() {
  clearTimeout(settleTimer)
  settleTimer = setTimeout(() => { navigating = false }, 220)
}
function beginSection() {
  navigating = true
  settleSection()
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]')
  if (link && document.getElementById(link.hash.slice(1))) beginSection()
}, true)
window.addEventListener('hashchange', beginSection)
window.addEventListener('load', () => {
  const target = document.getElementById(location.hash.slice(1))
  if (target) {
    beginSection()
    target.scrollIntoView({behavior:'instant'})
  }
})
function syncSkillPanels() {
  if (navigating) { settleSection(); return }
  if (document.querySelector('dialog[open]')) return
  for (const panel of skillPanels) {
    const box = panel.getBoundingClientRect()
    const above = box.bottom <= 64
    const outside = above || box.top >= innerHeight
    if (outside) manualPanels.delete(panel)
    if (manualPanels.has(panel) || (panel.matches(':focus-within') && !outside)) continue
    if (outside && panel.open) {
      panel.open = false
      if (above) {
        const delta = panel.getBoundingClientRect().bottom - box.bottom
        if (Math.abs(delta) > 1) window.scrollBy({top:delta,behavior:'instant'})
      }
    } else if (!panel.open && box.bottom > 64 && box.top < innerHeight - 32) {
      panel.open = true
      if (box.top < 64) {
        window.scrollBy({top:panel.getBoundingClientRect().height - box.height,behavior:'instant'})
      }
    }
  }
}
window.addEventListener('scroll', syncSkillPanels, {passive:true})
window.addEventListener('load', syncSkillPanels)

// Touch screens reveal the artwork passing through the center of the viewport.
const touchPreview = matchMedia('(hover: none), (pointer: coarse)')
const centered = new IntersectionObserver(entries => {
  for (const entry of entries) entry.target.classList.toggle('in-focus', entry.isIntersecting)
}, {rootMargin:'-32% 0px -32% 0px'})
function setTouchPreview() {
  centered.disconnect()
  document.querySelectorAll('.portfolio-item').forEach(item => {
    item.classList.remove('in-focus')
    if (touchPreview.matches) centered.observe(item)
  })
}
touchPreview.addEventListener('change', setTouchPreview)
setTouchPreview()
