import { makeStyles } from "@material-ui/core";
import { useState } from "react";

const useStyle = makeStyles(theme => ({
    toastAlert:{
        position: 'fixed',
        top: '20%',
        right: -500,
        padding: '10px 15px',
        backgroundColor: '#000',
        color: '#fff',
        borderRadius: '3px 3px 0 0',
        transition:'.3s all ease-in-out',
        '&.show':{
            right: 30, 
        },
    },
    progressBar:{
        left: 0,
        bottom: -3,
        height: 3,
        // width:'100%',
        borderRadius: '0 0 3px 3px',
        backgroundColor: '#ec6919',
        position: 'absolute',
    }
}))

const ToastAlert = ({showAlert,setShowAlert, message, alertType="info"}) => {
    const classes = useStyle()
    const timeOut = 3000
    const [width,setWidth] = useState(100)
    
    if(showAlert){
        setTimeout(()=>{
            setShowAlert(false)
        },timeOut)
    }
    
    return ( 
        <div className={`${classes.toastAlert} ${showAlert?'show':''}`}>
            <i className="fa">&#xf071;</i> {message}
            <div className={classes.progressBar} style={{width:`${width}%`}}></div>
        </div>
    );
}
 
export default ToastAlert;