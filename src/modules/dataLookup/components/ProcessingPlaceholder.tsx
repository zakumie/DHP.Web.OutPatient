import processingPlaceholder from 'assets/images/dataLookup/processingPlaceholder.svg'

const ProcessingPlaceholder = () => {
    return (
        <div className='d-flex flex-column align-items-center pt-5 pb-5'>
            <img alt="processing placeholder" src={processingPlaceholder} />
            <i className='pb-3' style={{color: '#6B7A99', fontSize: '19px'}}>Processing ....</i>
            <h5 style={{color: '#6B7A99', fontSize: '28px'}}>Data Lookup Underway</h5>
            <p className='text-center' style={{fontSize: '18px'}}>The system is currently retrieving the requested data.<br/>This process may take a moment. Please return after sometime.</p>
        </div>
    )
}

export default ProcessingPlaceholder
