import  { useEffect, useState } from 'react'

const LoginLayout = ({ children }) => {
  const [scroll, setScroll] = useState(false)

  useEffect(() => {
    window.addEventListener('scroll', () => {
      setScroll(window.scrollY > 50)
    })
  }, [scroll])

  return (
    <>
      <div className='layout'>
        {children}
      </div>
    </>
  )
}

export default LoginLayout
