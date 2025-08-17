import {OverlayTrigger, Tooltip} from 'react-bootstrap'
import { makeStyles } from '@material-ui/core';

const useStyle = makeStyles(theme => ({
    root:{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '4px 7px',
        backgroundColor: '#45bdaa',
        color: '#fff',
        fontSize: 10,
        borderRadius: 50,
        marginLeft: 5,

    },
}))

const Itooltip = ({message}) => {
    const classes = useStyle()
    return ( 
        <OverlayTrigger
            placement="top"
            overlay={
                <Tooltip id={`tooltip-message`}>
                    {message}
                </Tooltip>
            }
        >
            <span 
                className={`fa ${classes.root}`}
            >
                &#xf129;
            </span>
        </OverlayTrigger>
     );
}
 
export default Itooltip;