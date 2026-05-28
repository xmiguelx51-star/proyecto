// Manejo simple de vistas y autenticación (prototipo)
document.addEventListener('DOMContentLoaded', ()=>{
  const loginScreen = document.getElementById('login-screen')
  const mainScreen = document.getElementById('main-screen')
  const btnLogin = document.getElementById('btn-login')
  const btnLogout = document.getElementById('btn-logout')
  const navBtns = document.querySelectorAll('.nav-btn')
  const cards = document.querySelectorAll('.card.small')

  function showLogin(){ loginScreen.classList.add('active'); mainScreen.classList.remove('active') }
  function showMain(){ loginScreen.classList.remove('active'); mainScreen.classList.add('active') }

  btnLogin.addEventListener('click', ()=>{
    const email = document.getElementById('email').value.trim()
    const pass = document.getElementById('password').value.trim()
    if(!email || !pass){ alert('Ingrese correo y contraseña (solo prototipo)'); return }
    showMain()
  })

  btnLogout.addEventListener('click', ()=>{ showLogin(); document.getElementById('screen-title').textContent='Inicio' })

  // Navegación inferior
  navBtns.forEach(b=>b.addEventListener('click', ()=>{
    const target = b.dataset.nav
    navigateTo(target)
  }))

  // Tarjetas en home
  cards.forEach(c=>c.addEventListener('click', ()=>navigateTo(c.dataset.target)))

  // Botones volver
  document.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click', ()=>navigateTo('home')))

  // Tallas de botas
  document.querySelectorAll('.size').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const s = btn.textContent.trim()
      // Regla simple: 38-40 disponibles, 41-42 no disponibles (ejemplo)
      const available = ['38','39','40']
      const res = document.getElementById('size-result')
      if(available.includes(s)) res.textContent = `Talla ${s} disponible. Puedes agregar al carrito.`
      else res.textContent = `Talla ${s} actualmente sin stock.`
    })
  })

  function navigateTo(name){
    document.getElementById('screen-title').textContent = name === 'home' ? 'Inicio' : name.charAt(0).toUpperCase()+name.slice(1)
    document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'))
    if(name === 'home') document.getElementById('home-view').classList.add('active')
    if(name === 'overoles') document.getElementById('overoles-view').classList.add('active')
    if(name === 'botas') document.getElementById('botas-view').classList.add('active')
    if(name === 'envios') document.getElementById('envios-view').classList.add('active')
  }
})

// Carrito simple
let cart = []

function saveCart(){ localStorage.setItem('cart_demo', JSON.stringify(cart)) }
function loadCart(){ try{ const c = JSON.parse(localStorage.getItem('cart_demo')||'[]'); cart = Array.isArray(c)?c:[] }catch(e){cart=[]} updateCartCount() }

function updateCartCount(){
  const countEl = document.getElementById('cart-count')
  if(countEl) countEl.textContent = cart.length
}

function renderCart(){
  const list = document.getElementById('cart-list')
  const totalEl = document.getElementById('cart-total')
  if(!list) return
  list.innerHTML = ''
  if(cart.length === 0){ list.innerHTML = '<div class="cart-empty">El carrito está vacío.</div>'; totalEl.textContent = '' ; updateCartCount(); return }
  let total = 0
  cart.forEach((it, idx)=>{
    total += Number(it.price)
    const div = document.createElement('div')
    div.className = 'cart-item'
    div.innerHTML = `<div>${it.name}</div><div>${it.price} <button data-remove="${idx}" class="btn">Quitar</button></div>`
    list.appendChild(div)
  })
  totalEl.textContent = `Total: $${total}`
  updateCartCount()
  // attach remove handlers
  list.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click', ()=>{
    const i = Number(b.dataset.remove)
    cart.splice(i,1)
    saveCart(); renderCart()
  }))
}

// Añadir producto desde botones .add
document.addEventListener('click', (e)=>{
  const t = e.target
  if(t && t.matches && t.matches('.add')){
    const name = t.dataset.name || 'Producto'
    const price = Number(t.dataset.price || 0)
    cart.push({name, price})
    saveCart(); updateCartCount(); alert(`${name} agregado al carrito`)
  }
})

// Manejo tallas + agregar talla seleccionada
let selectedSize = null
document.addEventListener('click', (e)=>{
  const t = e.target
  if(t && t.matches && t.matches('.size')){
    document.querySelectorAll('.size').forEach(b=>b.classList.remove('selected'))
    t.classList.add('selected')
    selectedSize = t.dataset.size
    const res = document.getElementById('size-result')
    const available = ['38','39','40']
    if(available.includes(selectedSize)){
      res.textContent = `Talla ${selectedSize} disponible.`
      const addBtn = document.getElementById('add-size-btn')
      addBtn.style.display = 'inline-block'
    } else {
      res.textContent = `Talla ${selectedSize} sin stock.`
      document.getElementById('add-size-btn').style.display = 'none'
    }
  }
  if(t && t.id === 'add-size-btn'){
    if(!selectedSize){ alert('Seleccione una talla') ; return }
    const name = `Bota - Talla ${selectedSize}`
    const price = 60
    cart.push({name, price}); saveCart(); updateCartCount(); alert(`${name} agregado al carrito`)
  }
})

// Navegar a carrito y acciones de compra
document.addEventListener('click', (e)=>{
  const t = e.target
  if(t && t.matches && t.matches('.nav-btn')){
    if(t.dataset.nav === 'cart'){
      navigateTo('cart')
      renderCart()
    }
  }
  if(t && t.id === 'btn-checkout'){
    if(cart.length === 0){ alert('El carrito está vacío') ; return }
    alert('Compra simulada. Total: $' + cart.reduce((s,i)=>s+Number(i.price),0))
    cart = []; saveCart(); updateCartCount(); renderCart(); navigateTo('home')
  }
})

// Inicializar carrito desde localStorage
loadCart()
