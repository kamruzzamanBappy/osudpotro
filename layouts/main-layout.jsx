import dynamic from 'next/dynamic';
import { LayoutConsumer } from '../context/layoutContext';
const Footer = dynamic(() => import('../components/Footer'));
const Header = dynamic(() => import('../components/Header'));
const OrderFromPhone = dynamic(() => import('../components/OrderFromPhone'));
const FooterContent = dynamic(() => import('../components/FooterContent'));

const MainLayout = ({ children }) => {
  
  return (
    <LayoutConsumer>
      {({ orderFromPhone,layoutClass,footerContent,scroll,hdrStkyHeight }) => {
        const styles = {
          top: scroll ? hdrStkyHeight: 0
        }
        return (
          <div className={`layout ${layoutClass}`} style={styles}>
            <Header/>
            { children }
            {orderFromPhone === 'true' ? <OrderFromPhone /> : <></>}
            {footerContent === 'true' ? <FooterContent /> : <></>}
            <Footer backToTopVisible />
            
          </div>
        )
      }}
    </LayoutConsumer>
  )
}
export default MainLayout
