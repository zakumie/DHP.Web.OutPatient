import { StyleSheet, Font } from '@react-pdf/renderer';
import segoeScript from '../../assets/fonts/Segoe/Segoe-Script.ttf';

Font.register({ family: 'Segoe Script', src: segoeScript, fonts: [ 
        {
            src: segoeScript
        }
    ] 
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
    columnBorder:{
        border:"1px solid #C9D6E5",
        padding:5,
        alignItems:"center",
        width:113,
    },
    rowMarginBottom2: {
        marginBottom: 2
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
        marginBottom:10,
        display: 'flex',
        flexDirection: 'column',
        borderBottom:"1px solid #C9D6E5",
    },
    lastSection: {
        marginLeft: 15,
        marginRight: 15,
        padding: 5,
        paddingTop: 2,
        paddingBottom: 0,
        marginBottom:10,
        display: 'flex',
        flexDirection: 'column',
    },
    noBorderBottom: {
        borderBottom:"none",
    },
    sectionItemLeft: {
        paddingBottom:2,
    },
    sectionTitle: {
        fontSize: 10,
        color:"#086B85",
        fontWeight: 'extrabold',
    },
    sectionItem: {
        marginLeft:17,
        paddingBottom:2,
    },
    sectionItemTitle: {
        fontSize: 10,
        fontWeight: 'extrabold',        
        color:'#242424',
    },
    sectionItemLabel: {
        color: '#555E6D',
        fontSize: 10,
        fontStyle: 'extraitalic',
    },
    sectionItemText: {
        fontSize: 10,
        color:'#242424',
    },
    left40: {
        marginLeft: 10,
    },
    demographicItemContainer: {
        width: 150,
        maxWidth:150,
    },
    demographicItemContainer3Col: {
        width: 200,
        maxWidth:200,
    },
    medicaidNumber:{
        maxWidth:50,
    },    
    marginTop5: {
        marginTop: 5,
    },
    marginTop10: {
        marginTop: 10,
    },
    paddingBottom: {
        paddingBottom: 5,
    },
    borderBottom:{
        borderBottom:"1px solid #C9D6E5",
    },
    previewAddressContainer:{
        border:"1px solid #C9D6E5",
        borderRadius: 3,
        padding:5,
        alignItems:"center",
        width:160,
        marginRight:5,
        marginBottom:5,
    },
    addressList: {
        width:500,
        flexWrap: "wrap",
    },
    addressType:{
        marginBottom:5,
    },
    previewContactContainer:{
        border:"1px solid #C9D6E5",
        borderRadius: 3,
        padding:5,
        marginBottom:5,
    },
    previewContactCommunicationContainer:{
        alignItems:"flex-start",
        width:110,
    },
    previewContactCommunicationContainer50:{
        alignItems:"flex-start",
        width:60,
    },
    contactPreferredCommunication:{
        width:120,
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
    }
});