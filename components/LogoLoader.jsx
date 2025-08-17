import Image from 'next/image';
import styled from 'styled-components';

const LoaderWrapper = styled.div`
    height: 312px;
    display: grid;
    place-content: center;
    background: #fff;
    @media(max-width:768px){
        height: 250px;
    }
`

const LogoLoader = () => {
    return ( 
        <LoaderWrapper>
            <Image src='/assets/images/product-loader.gif' width="70" height="70"/>
        </LoaderWrapper>
    );
}
 
export default LogoLoader;