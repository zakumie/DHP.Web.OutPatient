import { StyleSheet, Font } from '@react-pdf/renderer';
import segoeScript from '../../../assets/fonts/Segoe/Segoe-Script.ttf';
import robotoRegular from '../../../assets/fonts/Roboto/Roboto-Regular.ttf';
import robotoBold from '../../../assets/fonts/Roboto/Roboto-Bold.ttf';

Font.register({ family: 'Segoe Script', src: segoeScript, fonts: [ 
        {
            src: segoeScript
        }
    ] 
})

Font.register({
    family: 'Roboto',
    fonts: [
        { src: robotoRegular, fontWeight: 400 },
        { src: robotoBold, fontWeight: 700 },
    ]
});

export const newSharedStyles = StyleSheet.create({
    section: {
        marginLeft: 15,
        marginRight: 15,
        padding: 5,
        paddingTop: 4,
        paddingBottom: 0,
        display: 'flex',
        flexDirection: 'column',
        borderBottom:"1px solid #C9D6E5",
    },
    sectionTitle: {
        color: '#6B7A99',
        fontSize: 10,
        fontWeight: 600,
        paddingTop: 8,
    },
    sectionItem: {
        marginLeft: 12,
        paddingTop: 4,
        marginTop: 4,
    },
    sectionItemNote: {
        fontSize: 10,
        paddingTop: 2,
        marginLeft: 24
    },
    sectionItemSuggestion: {
        fontSize: 10,
        paddingTop: 2,
        marginLeft: 36
    }
})

export const sharedStyles = StyleSheet.create({
    row: {
        flexDirection: 'row',
    },
    cellFull: {
        flex: 1,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        alignContent: 'flex-end',
    },
    columnsDivide:{
        flexDirection: 'column',
        display: 'flex',
        flex: 1,
    },
    columns:{
        flexDirection: 'column',
    },
    vitalSignValueColumns:{
        flexDirection: 'column'
    },
    columnBorder:{
        border:"1px solid #C9D6E5",
        padding:5,
        alignItems:"center",
        width:113,
    },
    columnLabValue:{
        width:60,        
        padding:1,
        alignItems:"center",
        paddingTop:-5,
    },
    vitalSignValue: {
        width:460,
        flexWrap: "wrap",
    },
    rowMarginBottom2: {
        marginBottom: 2
    },
    rowMarginBottom5: {
        marginBottom: 5
    },
    labelVitalSignWith: {
        width: 90,
    },
    labelReviewOfSystemWith: {
        width: 110
    },
    page: {
        display: 'flex',
        flexDirection: 'column',
        paddingTop: 30,
        paddingBottom: 20,
        paddingLeft: 5,
        paddingRight: 5,
    },
    section: {
        marginLeft: 15,
        marginRight: 15,
        padding: 5,
        paddingTop: 2,
        paddingBottom: 0,
        display: 'flex',
        flexDirection: 'column',
        borderBottom:"1px solid #C9D6E5",
    },
    noBorderBottom: {
        borderBottom:"none",
    },
    borderSignatureBottom: {
        borderBottom:"2px solid #C9D6E5",
        width:300,
        paddingLeft:20,
    },
    noteSignatureBy: {
        fontSize: 10, 
        marginBottom: 5
    },
    sectionTitle: {
        fontSize: 10,
        color:"#086B85",
        fontWeight: 'extrabold',
    },
    assessmentItem: {
        marginBottom: 10,
    },
    sectionVitalSignItem: {
        marginBottom: 5,
    },
  
    sectionItem: {
        marginLeft:17,
        paddingBottom:2,
    },
    subSectionItem: {
        marginLeft: 25,
        paddingBottom: 2,
        fontSize: 10
    },
    sectionItemLeft: {
        paddingBottom:2,
    },
    sectionMedicationFrequency:{
        maxWidth: 100,
    },
    sectionMedicationName:{
        maxWidth: 200,
    },
    sectionImmunizationName:{
        maxWidth: 400,
    },
    sectionItemTitle: {
        fontSize: 10,
        fontWeight: 'extrabold'
    },
    sectionItemEmphasize: {
        fontSize: 10,
        fontFamily: 'Roboto',
        fontWeight: 'extrabold'
    },
    sectionMedicationText:{
        marginLeft:10,
    },    
    sectionGapLeft:{
        marginLeft: 20,
        flexShrink: 0,
    },
    dateRight: {
        position: 'absolute',
        textAlign: 'left',
        right: 0,
        width: 110,
    },
    problemListDate:{
        right: 5,
    },
    addendumCategoryRight: {
        position: 'absolute',
        textAlign: 'left',
        right: 0,
        width: 150,
    },
    maxWithAddendumBillingCode: {
        width: 40,
    },
    maxWithAddendumBillingDesc: {
        width: 430,
    },
    maxWithAddendumUnit: {
        width: 100,
    },
    maxWithBillingCodeDesc: {
        maxWidth: 500,
    },
    addendumBillingStatus: {
        position: 'absolute',
        textAlign: 'right',
        right: 0,
        width:50
    },    
    statusRight: {
        position: 'absolute',
        textAlign: 'left',
        right: 130,
        width: 70,
    },
    medicationStatus: {
        position: 'absolute',
        textAlign: 'left',
        right: 130,
        width: 110,
    },
    allergieTitle:{
        minWidth:50,
        maxWidth:50,
    },
    severityRight: {
        width:50,
    },
    allergieStatus:{
        width:50,
    },
    left30: {
        marginLeft: 30,
    },
    amountRight: {
        position: 'absolute',
        textAlign: 'left',
        right: 180,
        width: 100,
    },
    sectionItemContent: {
        marginLeft:17,
        marginRight: 30,
    },
    sectionItemLabel: {
        color: '#9DA5B1',
        fontSize: 10,
        fontStyle: 'extraitalic',
        paddingTop: 5,
    },
    sectionItemText: {
        fontSize: 10,
        fontWeight: 'extrabold',
        paddingTop: 5,
    },
    problemListCode: {
        width: 50
    },
    problemListDesc: {
        width: 300,
    },
    textDesc: {
        maxWidth: 430,
    },
    simpleItemText: {
        maxWidth: 480,
    },
    maxWithAddendumBilling: {
        maxWidth: 250,
    },
    subsection: {
        marginTop: 5,
        marginLeft: 15,
        marginRight: 15,
        marginBottom: 5,
        padding: 5,
        display: 'flex',
        flexDirection: 'column',
    },
    subsectionTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    subsectionText: {
        fontSize: 10,
    },
    subsectionTextMargin: {
        marginLeft: 15,
    },
    contentCenter: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    contentEnd: {
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    contentStart: {
        justifyContent: 'flex-start',
        alignItems: 'center',
    },
    pageHeaderLeft: {
        position: 'absolute',
        fontSize: 8,
        color: '#9DA5B1',
        top: 10,
        left: 25,
    },
    pageHeaderPatient: {
        position: 'absolute',
        fontSize: 8,
        color: '#9DA5B1',
        top: 10,
        left: 220,
    },
    pageHeaderDOS: {
        position: 'absolute',
        fontSize: 8,
        color: '#9DA5B1',
        top: 10,
        right: 140,
    },
    pageHeaderRight: {
        position: 'absolute',
        fontSize: 8,
        color: '#9DA5B1',
        top: 10,
        right: 25,
        textAlign: 'right',
    },
    pageHeaderLogo: {
        width: 60,
        height: 20,
        objectFit:'scale-down',
        position: 'absolute',
        color: '#9DA5B1',
        top: 10,
        right: 25,
        textAlign: 'right',
    },
    pageFooterLeft: {
        position: 'absolute',
        fontSize: 8,
        color: '#9DA5B1',
        bottom: 10,
        left: 25,
    },
    pageFooterRight: {
        position: 'absolute',
        fontSize: 8,
        color: '#9DA5B1',
        bottom: 10,
        right: 25,
        textAlign: 'right',
    },
    abnormalText: {
        color: '#00a2ed'
    },
    nonExistentSignature: {
        fontFamily: "Segoe Script"
    },
    pdfViewer: {
        width: '100%',
        height: '95%',
    },
    cqmAddendumContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cqmAddendumTextContainer: {
        flex: 1,
        maxWidth: 500,
    },
    cqmAddendumStatusContainer: {
        justifyContent: 'flex-end', 
        alignItems: 'flex-end',
        width: 70,
    },
});
