import s from './og.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  return (
    <main className={s.og}>
      <div className={s.text}>
        <p className={s.name}>Girari Garage</p>
        <h1 className={s.h}>
          Every part
          <br />
          has a price.
        </h1>
        <p className={s.sub}>Car garage and detailing · Sector 63, Noida</p>
      </div>
      <img className={s.img} src="/seq/l/f_031.webp" width={1000} height={1000} alt="" />
      <div className={s.stripe} />
    </main>
  )
}
