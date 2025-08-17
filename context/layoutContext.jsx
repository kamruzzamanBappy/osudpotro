import { createContext, useEffect, useState } from 'react';
import { stickyHeight } from '../config';
import BlankLayout from '../layouts/blank-layout';
import LoginLayout from '../layouts/login-layout';
import MainLayout from '../layouts/main-layout';

let Context = null;
const {Provider, Consumer} = Context =  createContext()

const LayoutProvider = ({layout, layoutClass='', dynamicUrl="/category/[slug]",orderFromPhone=`false`,footerContent=`false`,children}) =>{

    const [scroll, setScroll] = useState(false)
    const [hdrStkyHeight,setHeight] = useState(stickyHeight)

    useEffect(() => {
        const headerHeight = document.getElementsByTagName('header')[0]?.offsetHeight || hdrStkyHeight
        setHeight(headerHeight)

        var listener = window.addEventListener('scroll', () => {
            setScroll(window.scrollY > headerHeight)
        })
        return () => {
            window.removeEventListener("scroll", listener)
        }
    }, [])
    
    return (
        <Provider value={{layout,dynamicUrl,orderFromPhone,footerContent,scroll,hdrStkyHeight,layoutClass}}>
            {   layout === "Login" && <LoginLayout>{ children }</LoginLayout> }
            {   layout === "Main" && <MainLayout>{ children }</MainLayout> }
            {   layout === "Blank" && <BlankLayout>{ children }</BlankLayout> }
        </Provider>
    )    
}

export { LayoutProvider, Consumer as LayoutConsumer, Context as LayoutContext };

