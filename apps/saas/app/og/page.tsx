import s from '../misc.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  return (
    <div className={s.og}>
      <div className={s.ogWord}>pheri</div>
      <img className={s.ogTown} src="/img/og-town.webp" width={929} height={618} alt="" />
      <p className={s.ogLine}>Today’s delivery round, in the shortest order.</p>
    </div>
  )
}
