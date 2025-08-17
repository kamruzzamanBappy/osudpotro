import styled from 'styled-components';
import { RootImgUrl } from '../constants/const';
import CustomImage from './CustomImage';



const NoDataFound = ({w=350,h=350,fs=1.8,msg='Data'}) => {
    const EmptyBox = styled.div`
        display: flex;
        flex-direction: column;
        align-items: center;
        margin-bottom: 30px;
        .no-title{
            font-size: ${fs}rem;
            font-weight: 500
        }
        @media(max-width:768px){
            flex-basis: 65%;
            width: 65%;
            margin: 0 auto;
            .no-title{
                font-size: 1.5rem;
            }
        }
    `

    return (
        <EmptyBox>
            <CustomImage 
                Src={`${RootImgUrl}project_assets/no_data.png`} 
                alt={`No ${msg} Found`} 
                width={w} 
                height={h}
                fullurl={true}
            />
            <p className='no-title'>No {msg} Found</p>
        </EmptyBox>
    )
}

export default NoDataFound