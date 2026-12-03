import { FormEvent, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { OperationsApp } from './admin/OperationsApp'
import { PortalApp } from './portal/PortalApp'
import { supabase } from './lib/supabase'
import './styles.css'
import './public-overrides.css'
import './admin/admin.css'

const image = (name: string) => `/roundedge-interiors/${name}.jpeg`
const services = [
  ['Full Home Interiors', 'dark-kitchen', 'Warm-toned modular kitchen with a central island'],
  ['Modular Kitchens', 'feature-kitchen', 'Contemporary modular kitchen with panelled cabinetry'],
  ['Wardrobes & Storage', 'glass-wardrobe', 'Illuminated wardrobe with framed glass doors'],
  ['Custom Joinery', 'built-in-wardrobe', 'Built-in wardrobe with open shelving'],
] as const
const gallery = [
  ['Layered kitchen lighting', 'dark-kitchen', 'Kitchen island with warm integrated lighting'],
  ['Modern kitchen palette', 'feature-kitchen', 'Modular kitchen with blue cabinetry and wood accents'],
  ['Glass-front storage', 'glass-wardrobe', 'Tall illuminated storage with framed glass doors'],
  ['Dressing-room planning', 'walk-in-wardrobe', 'Walk-in wardrobe organised behind sliding glass doors'],
  ['Built-in storage', 'built-in-wardrobe', 'Floor-to-ceiling wardrobe with open shelving'],
  ['Feature-wall detailing', 'feature-wall', 'TV feature wall with fluted panels and accent lighting'],
] as const

function InvitePassword() {
  const [password, setPassword] = useState(''); const [confirm, setConfirm] = useState(''); const [message, setMessage] = useState(''); const [saving, setSaving] = useState(false)
  const submit = async (event: FormEvent) => { event.preventDefault(); if (password.length < 8) return setMessage('Use at least 8 characters.'); if (password !== confirm) return setMessage('The passwords do not match.'); if (!supabase) return setMessage('Supabase is not configured.'); setSaving(true); const { error } = await supabase.auth.updateUser({ password }); setSaving(false); if (error) setMessage(error.message); else { setMessage('Password created. Opening your management dashboard…'); setTimeout(() => { window.location.href = '/admin' }, 900) } }
  return <main className="admin-login"><a href="/">← Back to RoundEdge</a><form onSubmit={submit}><p className="eyebrow">Owner account</p><h1>Create your password</h1><p>Your invitation has been verified. Choose a private password for your RoundEdge owner login.</p><label>New password<input type="password" autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} required/></label><label>Confirm password<input type="password" autoComplete="new-password" value={confirm} onChange={event => setConfirm(event.target.value)} required/></label>{message && <p className={message.startsWith('Password created') ? 'success' : 'admin-error'}>{message}</p>}<button className="admin-button" disabled={saving}>{saving ? 'Saving…' : 'Create password'}</button></form></main>
}

function ResetPassword() {
  const [password, setPassword] = useState(''); const [confirm, setConfirm] = useState(''); const [message, setMessage] = useState(''); const [saving, setSaving] = useState(false)
  const submit = async (event: FormEvent) => { event.preventDefault(); if (password.length < 8) return setMessage('Use at least 8 characters.'); if (password !== confirm) return setMessage('The passwords do not match.'); if (!supabase) return setMessage('Password reset is not configured.'); setSaving(true); const { error } = await supabase.auth.updateUser({ password }); setSaving(false); if (error) setMessage(error.message); else { setMessage('Password updated. Opening your owner workspace…'); setTimeout(() => { window.history.replaceState({}, '', '/admin'); window.location.href = '/admin' }, 900) } }
  return <main className="admin-login"><a href="/">← Back to RoundEdge</a><form onSubmit={submit}><p className="eyebrow">Owner account</p><h1>Reset password</h1><p>Choose a new private password for your RoundEdge owner workspace.</p><label>New password<input type="password" autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} required/></label><label>Confirm password<input type="password" autoComplete="new-password" value={confirm} onChange={event => setConfirm(event.target.value)} required/></label>{message && <p className={message.startsWith('Password updated') ? 'success' : 'admin-error'}>{message}</p>}<button className="admin-button" disabled={saving}>{saving ? 'Saving…' : 'Update password'}</button></form></main>
}

function OwnerLogin({ onSignedIn }: { onSignedIn: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!supabase) return setMessage('Owner login is not configured yet. Please add the Supabase production settings.')
    setSaving(true)
    setMessage('')
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setSaving(false)
    if (error) return setMessage(error.message)
    onSignedIn()
  }

  const requestReset = async () => {
    if (!email.trim()) return setMessage('Enter your owner email first, then request a password reset.')
    if (!supabase) return setMessage('Owner login is not configured yet. Please add the Supabase production settings.')
    setSaving(true)
    setMessage('')
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/admin?reset=1` })
    setSaving(false)
    if (error?.message.toLowerCase().includes('rate limit')) {
      setMessage('The reset email limit has been reached. Please wait up to one hour, then request one new link.')
      return
    }
    setMessage(error ? 'We could not send a reset email. Please try again later.' : 'If an owner account matches this email, a reset link has been sent.')
  }

  return <main className="admin-login"><a href="/">← Back to RoundEdge</a><form onSubmit={submit}><p className="eyebrow">Owner account</p><h1>Welcome back</h1><p>Sign in to manage RoundEdge projects, consultations and client workspaces.</p><label>Email<input type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required /></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required /></label><button className="reset-button" type="button" onClick={requestReset} disabled={saving}>Reset password by email</button>{message && <p className={message.startsWith('If an owner') ? 'success' : 'admin-error'}>{message}</p>}<button className="admin-button" disabled={saving}>{saving ? 'Working…' : 'Sign in securely'}</button></form></main>
}

function AdminRoute() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null)
  useEffect(() => {
    if (!supabase) { setSignedIn(false); return }
    void supabase.auth.getUser().then(({ data }) => setSignedIn(Boolean(data.user)))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(Boolean(session?.user)))
    return () => listener.subscription.unsubscribe()
  }, [])
  if (signedIn === null) return <main className="ops-empty">Checking secure owner access…</main>
  return signedIn ? <OperationsApp /> : <OwnerLogin onSignedIn={() => setSignedIn(true)} />
}

function BookingForm() {
  const [sent, setSent] = useState(false); const [error, setError] = useState(''); const [sending, setSending] = useState(false)
  const submit = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (!supabase) return setError('Consultations will start saving once Supabase is connected.'); const form = new FormData(event.currentTarget); setSending(true); setError(''); const { error: requestError } = await supabase.from('consultation_requests').insert({name:String(form.get('name')).trim(),phone:String(form.get('phone')).trim(),email:String(form.get('email')).trim(),service:String(form.get('service')),message:String(form.get('message')).trim() || null}); setSending(false); if (requestError) setError('We could not send your request. Please call us directly.'); else setSent(true) }
  if (sent) return <div className="success">Thank you — your consultation request has been received. Our team will contact you soon.</div>
  return <form onSubmit={submit}><label>Name<input name="name" minLength={2} required/></label><label>Phone<input name="phone" inputMode="tel" minLength={10} required/></label><label>Email<input name="email" type="email" required/></label><label>Service<select name="service"><option>Full Home Interiors</option><option>Modular Kitchen</option><option>Wardrobes &amp; Storage</option><option>Renovation</option></select></label><label className="wide">Message (optional)<textarea name="message" rows={3}/></label>{error&&<p className="wide error">{error}</p>}<button className="button wide" disabled={sending}>{sending?'Sending…':'Request Consultation'}</button></form>
}

function Home() {
  const [mobile,setMobile] = useState(false); const [dark,setDark] = useState(false)
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : ''; return () => { delete document.documentElement.dataset.theme } }, [dark])
  useEffect(() => { const contact = document.querySelector('footer .footer > div:last-child p'); if (contact) contact.textContent = '9717979898 · Plot no. 7, Sector 85, Vill. Bhudena, Greater Faridabad' }, [])
  useEffect(() => { const hero = document.querySelector('.hero'); if (!hero) return; const video = document.createElement('video'); video.className = 'intro-video'; video.src = '/roundedge-introduction.mov'; video.muted = true; video.loop = true; video.autoplay = true; video.playsInline = true; video.setAttribute('aria-hidden', 'true'); hero.prepend(video); return () => video.remove() }, [])
  useEffect(() => { const featuredImage = document.querySelector('#projects img') as HTMLImageElement | null; if (featuredImage) featuredImage.src = image('walk-in-wardrobe'); document.querySelectorAll('a[href="#ideas"]').forEach(link => link.setAttribute('href', '#services')) }, [])
  return <>
    <header className="header"><a className="brand" href="#top"><img src="/roundedge-logo.jpeg" alt="RoundEdge — Modern Elegance, Timeless Comfort" /></a><nav className={mobile ? 'open' : ''}>{[['Design Ideas', '#ideas'], ['Services', '#services'], ['Our Work', '#projects'], ['How It Works', '#journey'], ['Cost Calculator', '#calculator'], ['About Us', '#about']].map(([label, link]) => <a key={label} href={link} onClick={() => setMobile(false)}>{label}</a>)}<a className="button nav-button" href="#book" onClick={() => setMobile(false)}>Book Consultation</a></nav><div className="header-actions"><button className="icon" aria-label="Toggle dark mode" onClick={() => setDark(!dark)}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button><button className="icon menu" aria-label="Toggle menu" onClick={() => setMobile(!mobile)}>{mobile ? <X /> : <Menu />}</button></div></header>
    <main id="top">
      <section className="hero"><div className="hero-image" /><div className="container hero-content"><p className="eyebrow">Modern Elegance, Timeless Comfort</p><h1>Designed for Today.<br />Crafted for a Lifetime.</h1><p className="lead">Thoughtfully designed interiors that bring modern elegance and timeless comfort into every corner of your home.</p><div className="row"><a className="button" href="#book">Book Your Consultation</a><a className="button outline light" href="#ideas">Explore Our Designs</a></div></div></section>
      <section id="about"><div className="container split"><div><p className="eyebrow">Our Story</p><h2>Our Story</h2><p>What began in 2013 as a modest display unit operating from a single-room office has evolved into RoundEdge, an interior design and manufacturing brand with its own 5,000 sq. ft. manufacturing facility equipped with advanced automated machinery.</p><p>Our journey reflects years of dedication, innovation and an unwavering commitment to quality. With our in-house manufacturing capabilities, we seamlessly integrate design, technology and craftsmanship, ensuring exceptional precision, superior finishes and consistent quality across every project.</p><p>From humble beginnings to transforming spaces, our vision remains the same — to create timeless, elegant and functional interiors that reflect the individuality of every client.</p><p>Designed with purpose. Crafted with precision. Built to last.</p></div><div className="image-frame"><img src={image('feature-wall')} alt="Feature wall with fluted panels, integrated lighting and a marble-look centre panel" /></div></div></section>
      <section id="services" className="sand"><div className="container"><p className="eyebrow">Services</p><h2>Interiors, room by room</h2><div className="service-grid">{services.map(([name, file, alt]) => <a key={name} href="#book" className="service-card"><img src={image(file)} alt={alt} /><h3>{name}</h3></a>)}</div></div></section>
      <section id="ideas"><div className="container"><p className="eyebrow">Design inspiration</p><h2>Explore the details</h2><div className="gallery">{gallery.map(([label, file, alt]) => <div key={label}><img src={image(file)} alt={alt} /><span>{label}</span></div>)}</div></div></section>
      <section id="projects" className="sand"><div className="container split"><div className="project-photo"><img src={image('dark-kitchen')} alt="Custom kitchen island and cabinetry with warm integrated lighting" /></div><div><p className="eyebrow">In focus</p><h2>Design that works as beautifully as it looks</h2><p>From space planning to the finishing details, we create tailored interiors around the way you live. Speak to the RoundEdge team about your home and the spaces you want to transform.</p><a className="button" href="#book">Start a conversation</a></div></div></section>
      <section id="calculator"><div className="container narrow"><p className="eyebrow">Cost calculator</p><h2>Estimate your interior</h2><div className="calculator"><h3>Indicative estimates</h3><p className="estimate">Built for your space</p><p className="note">A detailed estimator will use your project requirements. This is not a final quotation.</p><a className="button" href="#book">Discuss with a designer</a></div></div></section>
      <section id="journey" className="navy"><div className="container"><p className="eyebrow">The RoundEdge experience</p><h2>Five stages, one calm process</h2><div className="steps">{[['01', 'Discover', 'We listen to how you live.'], ['02', 'Design', 'Concepts, layouts and materials.'], ['03', 'Refine', 'Together, we adjust the details.'], ['04', 'Execute', 'Coordinated, careful delivery.'], ['05', 'Reveal', 'Your finished home.']].map(([num, title, body]) => <div key={num}><b>{num}</b><h3>{title}</h3><p>{body}</p></div>)}</div></div></section>
      <section className="navy" id="book"><div className="container narrow"><p className="eyebrow">Consultation</p><h2>Let’s Create a Space That Feels Like You.</h2><BookingForm /></div></section>
    </main>
    <footer><div className="container footer"><div><img src="/roundedge-logo.jpeg" alt="RoundEdge" /><p>Modern Elegance, Timeless Comfort</p></div><div><b>Explore</b><a href="#ideas">Design Ideas</a><a href="#projects">Our Work</a><a href="#calculator">Calculator</a></div><div><b>Services</b><a href="#services">Full Home</a><a href="#services">Kitchens</a><a href="#services">Wardrobes</a></div><div><b>Contact</b><p>[Address — to be added]<br />[Phone — to be added]</p></div></div></footer>
    <a className="floating button" href="#book">Book Consultation</a>
  </>
}

const recoveryLink = location.search.includes('reset=1') || location.hash.includes('type=recovery') || location.search.includes('type=recovery')
const inviteLink = Boolean(supabase && (location.hash.includes('access_token') || location.search.includes('type=invite') || location.search.includes('code=')))
createRoot(document.getElementById('root')!).render(location.pathname.startsWith('/admin') ? (recoveryLink ? <ResetPassword/> : <AdminRoute/>) : location.pathname.startsWith('/portal') ? <PortalApp/> : inviteLink ? <InvitePassword/> : <Home/>)
