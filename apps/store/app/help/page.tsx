import { delivery, returns, bulbs, care, ZONES, shop } from '@/content/info'
import { PinCheck } from '@/components/Small'
import { HangLamp } from '@/components/Poster'
import s from '@/components/buy.module.css'

export const metadata = { title: 'Delivery, returns and bulbs', description: 'How Peeli Batti lamps are delivered, how returns work, which bulb fits (B22 or E27) and how to look after brass, cane and glass.' }

export default function Help() {
  return (
    <div className={s.help}>
      <HangLamp slug="jharokha" className={s.helpLamp} sizes="(min-width: 900px) 20vw, 34vw" />
      <h1>Delivery, returns, bulbs and care</h1>
      <nav className={s.toc} aria-label="On this page">
        <a href="#delivery">Delivery</a><a href="#returns">Returns and warranty</a><a href="#bulbs">Bulbs and fitting</a><a href="#care">Care</a><a href="#contact">Contact</a>
      </nav>
      <section id="delivery" className={s.sec}>
        <h2>Delivery</h2>
        <ul>{delivery.map((t) => <li key={t}>{t}</li>)}</ul>
        <table className={s.zones}>
          <thead><tr><th scope="col">PIN code starts with</th><th scope="col">Where</th><th scope="col">After dispatch</th></tr></thead>
          <tbody>
            {ZONES.map((z) => (
              <tr key={z.digits}><td className="num">{z.digits.split('').join(' or ')}</td><td>{z.name}</td><td className="num">{z.days}</td></tr>
            ))}
          </tbody>
        </table>
        <PinCheck />
      </section>
      <section id="returns" className={s.sec}>
        <h2>Returns and warranty</h2>
        <ul>{returns.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>
      <section id="bulbs" className={s.sec}>
        <h2>Bulbs and fitting</h2>
        <dl className={s.qa}>{bulbs.map((b) => <div key={b.q}><dt>{b.q}</dt><dd>{b.a}</dd></div>)}</dl>
      </section>
      <section id="care" className={s.sec}>
        <h2>Care</h2>
        <dl className={s.qa}>{care.map((b) => <div key={b.q}><dt>{b.q}</dt><dd>{b.a}</dd></div>)}</dl>
      </section>
      <section id="contact" className={s.sec}>
        <h2>Contact</h2>
        <p>
          {shop.name} workshop, {shop.address}. Phone <span className="num">{shop.phone}</span>, {shop.hours}. The shop is a concept, so the number is not a real line; the assistant at the bottom of the page can answer most questions from what is written here.
        </p>
      </section>
    </div>
  )
}
