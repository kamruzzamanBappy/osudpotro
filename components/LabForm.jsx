import { find } from 'lodash';
import { useEffect, useState } from "react";
import { useSelector } from 'react-redux';

const LabForm = ({setView, setPatient, addressData}) => {
    const [isFormInValid,setFormValidity] = useState(true)
    const [errorMsg, setErrorMsg] = useState('')

    const patientAddreses = useSelector( state => state.diagnostic.addresses ) 
    
    let defaultFormData = {
        name: !!addressData && addressData?.name || '',
        number: !!addressData && addressData?.number || '',
        age:  !!addressData && addressData?.age || '',
        gender:  !!addressData && addressData?.gender ||'male',
        email: !!addressData &&  addressData?.email || '',
        full_address: !!addressData && `${addressData?.address}, ${addressData?.thana_name}, ${addressData?.district_name}` || '',
    }

    const [formData,setFormData] = useState(defaultFormData)
    
    const [formErrors,setFormErrors] = useState({
        name:'',
        number: '',
        age: '',
        gender:'',
        email:'',
        full_address: '',
    })

    const validateField = (fieldName, value) =>{
        let fieldValidationErrors = formErrors;
        switch(fieldName) {
            case 'name':
            fieldValidationErrors.name = value  ? ''  : 'Name is required';
            break;
            case 'number':
            if(value === ''){
                fieldValidationErrors.number = 'Contact number is required'
            }else if(value.length !== 11 ){
                fieldValidationErrors.number = 'Contact number is not valid'
            }else{
                fieldValidationErrors.number = ''
            }
            break;
            case 'age':
            fieldValidationErrors.age = value  ? '' : 'Age is required';
            break;
            case 'gender':
            fieldValidationErrors.gender = value  ? '' : 'Gender is required';
            break;
            break;
            case 'full_address':
            fieldValidationErrors.full_address = value ? '' : 'Address is required';
            break;
            default:
            break;
        }
        setFormErrors(fieldValidationErrors);
    }


    const handleUserInput = (e) =>{
        const name = e.target.name;
        const value = e.target.value;
        const newFormData = {
            ...formData,
            [name]: value
        }
        setFormData(newFormData)
        setPatient(newFormData)
        validateField(name, value)
        setFormValidity(!!find(formErrors, pop =>  pop !== ''))
    }

    useEffect(()=>{
        if(!!addressData){
            const newFormData = {
                name: addressData?.name || '',
                number: addressData?.contact.substr(3) || '',
                age:  addressData?.age || '',
                gender:  addressData?.gender ||'male',
                email: addressData?.email || '',
                full_address: `${addressData?.address}, ${addressData?.thana_name}, ${addressData?.district_name}` || '',
            }
            setFormData(newFormData)
        }
    },[addressData])

    useEffect(()=>{
        if(!!patientAddreses && patientAddreses.length>0){
            const addressData = patientAddreses[0]
            const newFormData = {
                name: addressData?.name || '',
                number: addressData?.contact.substr(3) || '',
                age:  addressData?.age || '',
                gender:  addressData?.gender ||'male',
                email: addressData?.email || '',
                full_address: `${addressData?.address}, ${addressData?.thana_name}, ${addressData?.district_name}` || '',
            }
            setFormData(newFormData)
        }
    },[patientAddreses])

    return ( 
        <div className="form">
            <div className="form-group">
                <input type="text" className={`form-control ${formErrors.name !== "" ? 'is-invalid' : 'is-valid'} mt-0`} id="name" name="name"
                    placeholder="Patient's Name"
                    value={formData.name}
                    aria-describedby="name-feedback"
                    onChange={handleUserInput} 
                    onBlur={handleUserInput} 
                    required />

                <div id="name-feedback" className={formErrors.name !== "" ? 'invalid-feedback' : 'valid-feedback'}>
                    {formErrors.name}
                </div>
            </div>
            <div className="form-group">
                <input type="text" className={`form-control ${formErrors.number !== "" ? 'is-invalid' : 'is-valid'} mt-0`} id="number" name="number"
                    placeholder="Contact Number"
                    value={formData.number}
                    aria-describedby="number-feedback"
                    onChange={handleUserInput} 
                    onBlur={handleUserInput} 
                    required />

                <div id="number-feedback" className={formErrors.number !== "" ? 'invalid-feedback' : 'valid-feedback'}>
                    {formErrors.number}
                </div>
            </div>
            <div className='row'>
                <div className="col-md-9">
                    <div className="form-group mt-2 mb-0">
                        <label></label>
                        <input type="number" className={`form-control ${formErrors.age !== "" ? 'is-invalid' : 'is-valid'} mt-0`} id="age" name="age"
                            placeholder="Age"
                            value={formData.age}
                            aria-describedby="age-feedback"
                            onChange={handleUserInput} 
                            onBlur={handleUserInput} 
                            required />

                        <div id="age-feedback" className={formErrors.age !== "" ? 'invalid-feedback' : 'valid-feedback'}>
                        {formErrors.age}
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="form-group">
                        <label>Gender</label>
                        <div className='input-group'>
                            <label className={formData.gender === 'male' ? 'selected': null}>
                                <input type="radio" className={`form-control  mt-0`} name="gender"
                                value='male'
                                aria-describedby="gender-feedback"
                                onChange={handleUserInput} />
                                Male
                            </label>
                            <label className={formData.gender === 'female' ? 'selected': null}>
                                <input type="radio" className={`form-control mt-0`} name="gender"
                                value='female'
                                aria-describedby="gender-feedback"
                                onChange={handleUserInput} />
                                Female
                            </label>
                        </div>
                        <div className={formErrors.age !== "" ? 'invalid-feedback' : 'valid-feedback'}>
                            {formErrors.gender}
                        </div>
                    </div>
                </div>
            </div>
            <div className="form-group mt-3">
                <input type="text" className={`form-control ${formErrors.email !== "" ? 'is-invalid' : 'is-valid'} mt-0`} id="email" name="email"
                    placeholder="Email"
                    value={formData.email}
                    aria-describedby="email-feedback"
                    onChange={handleUserInput} 
                    onBlur={handleUserInput} 
                    required />

                <div id="email-feedback" className={formErrors.email !== "" ? 'invalid-feedback' : 'valid-feedback'}>
                {formErrors.email}
                </div>
            </div>

            <div className="form-group">
                <input type="text" className={`form-control ${formErrors.full_address !== "" ? 'is-invalid' : 'is-valid'} mt-0`} id="full_address" name="full_address"
                    placeholder="Full Address"
                    value={formData.full_address}
                    aria-describedby="full_address-feedback"
                    onClick={() => setView('address')}
                    onChange={handleUserInput} 
                    onBlur={handleUserInput} 
                    required />

                <div id="full_address-feedback" className={formErrors.full_address !== "" ? 'invalid-feedback' : 'valid-feedback'}>
                    {formErrors.full_address}
                </div>
            </div>
        </div>
    );
}
 
export default LabForm;