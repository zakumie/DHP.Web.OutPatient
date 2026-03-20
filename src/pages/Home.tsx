import { CCard, CCardBody, CCol, CRow } from "@coreui/react-pro";
import UserService from "../services/UserService";
import { cptCodesStorageKey, refModifiersStorageKey, refRacesStorageKey, referenceFunctionStorageKey, referenceStorageKey, vitalRangesStorageKey } from "../constants/globalConstants";
import FacilityDashboard from "../views/widgets/FacilityDashboard";


const Home = () => {
    const userService = new UserService();
    userService.checkVersion().then((response:any) => {
        var version = localStorage.getItem("apiversion");
        if(version !== response){
            localStorage.removeItem(referenceStorageKey);
            localStorage.removeItem(referenceFunctionStorageKey);
            localStorage.removeItem(vitalRangesStorageKey);
            localStorage.removeItem(cptCodesStorageKey);
            localStorage.removeItem(refModifiersStorageKey);
            localStorage.removeItem(refRacesStorageKey);
            localStorage.setItem("apiversion",response);         
        }
    })
    .catch((err) => console.log(err))

    return (

        <CCard className="min-vh-100-calc d-flex flex-row">
            <CCardBody>
                <CRow className="align-items-start">
                    <CCol xl={12}>
                        <FacilityDashboard />                  
                    </CCol>
                </CRow>           
            </CCardBody>
        </CCard>

    );
};

export default Home;