import { makeStyles } from '@material-ui/core'


const CallForPrice = ({size=18,color='eb1e2d'}) => {
    const useStyle = makeStyles(theme => ({
        phoneIcon :{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' height='${size}px' viewBox='0 0 24 24' width='${size}px' fill='%23${color}'%3E%3Cpath d='M0 0h24v24H0z' fill='none'/%3E%3Cpath d='M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z'/%3E%3C/svg%3E") !important`,
            width: `${size}px`,
            height: `${size}px`,
            '@media(max-width:768px)':{
                width: `calc(${size}px - ${size>12?4:2}px)`,
                height: `calc(${size}px - ${size>12?4:2}px)`
            }
        }
    }))

    const classes = useStyle()
    return <span data-rb-event-key="tel:09610001122" className="price-btn" onClick={(e) => window.open(`tel:09610001122`, '_self')}>
      <i className={`mat-icon ${classes.phoneIcon}`}></i> Call for Price
      </span>
}

export default CallForPrice

