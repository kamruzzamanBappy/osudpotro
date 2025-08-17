import { useEffect, useState } from 'react'
import Header from '../components/Header'

const BlankLayout = ({ children }) => {
  const [scroll, setScroll] = useState(false)

  useEffect(() => {
    var lister = window.addEventListener('scroll', () => {
      setScroll(window.scrollY > 50)
    })
    return () => {
      window.removeEventListener("scroll", lister)
    }
  }, [scroll])

  return (
    <div className='layout'>
      <Header />
      { children}
    </div>
  )
}
export default BlankLayout
