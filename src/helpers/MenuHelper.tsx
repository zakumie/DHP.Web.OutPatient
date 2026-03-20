import { CNavGroup, CNavItem, CTooltip } from "@coreui/react-pro";
import React from "react";
import MenuItem from "../components/items/MenuItem";
import GenericPage from "../pages/generic/GenericPage";
import ParentNavigationPage from "../pages/generic/ParentNavigationPage";
import { Option } from "@coreui/react-pro/dist/components/multi-select/CMultiSelect";
import SideBarMenuItem from "../components/items/SideBarMenuItem";
import { t } from "i18next";
import configData from '../config.json';
import { KeyValuePair } from "../services/AdministrationService";
import { dashboardItemId, patientListItemId, roundingItemId, encounterItemPrefixKey, chatProviderItemId, telehealthItemKey } from "../constants/globalConstants";
import { GlobalInfo } from "../contexts/GlobalContext";

export type IMenuItemProps = {
  imagePath: any,
  item: IMenuItem
}
export type IMenuItemType = 'PatientDetail'
    | 'PatientEncounter'
    | 'PatientAdmission'
    | 'TeleHealth'
    | 'TeleHealthSection'
    | 'ProgressNote'
    | 'PatientChart'
    | 'ChronicCareManagementNote'
    | 'AnnualWellnessVisitNote'
    | 'BiopsychosocialAssessmentNote'
    | 'LCSWNote'
    | 'LCSWTherapyServicesNote'
    | 'BAWMSNote'
    | 'BHPWMSNote'
    | 'ChargeCaptureNote'
    | 'DepressionNote'
    | 'WoundCareNote'
    | 'SpectrumWoundCareNote'
    | 'PsychologyNote'
    | 'SpectrumPsychologyNote'
    | 'PsychiatryNote'
    | 'PsychologyCapacityNote'
    | 'PsychologyAdmissionIntakeNote'
    | 'RehabNote'
    | 'CognitiveNote'
    | 'TCMNote'
    | 'EncounterNote'
    | 'SoapNote'
    | 'ThrivePsychiatryNote'
    | 'ThrivePsychiatryAdmission'
    | 'ThrivePsychologyNote'
    | 'ThrivePsychologyAdmission'
    | 'ThrivePsychologyCapacity'
    | 'OnCallNote'
    | 'OnCall'
    | 'DischargeSummaryNote'
    | 'PsychProviderNote'
    | 'BAWOMSNote'
    | 'SpectrumBAWMSNote'
    | 'ChronicConditionNote'
    | 'UnstructuredOnCallNote'
    | 'HomeHealthCertNote'
    | 'MentalBiopsychosocialNote'
    | 'MentalHealthWeeklyNote'
    | 'FamilyTherapyNote'
    | 'CrisisNote'
    | 'RespiratoryNote'
    | 'GroupTherapyNote'
    | 'PMRPainConsultNote'
    | 'SNFSubsequentVisitNote'
    | 'PainManagementConsultNote'
    | 'ReAdmissionRTANote'
    | 'ALFInitialEvalNote'
    | 'LTCSubsequentNote'
    | 'ALFSubsequentNote'
    | 'PhysicianVisitNote'
    ;

export type IMenuItemElement = {
  id: string,
  entityid: string,
  name: string,
  virtualPath: string,
  menuIconPath?: string,
  iconPath?: string,
  displayOrder?: number,
  parentId?: string,
  badgeText?: string,
  tooltipText?: any,
  props?: any,
  type?: IMenuItemType,
  keepMounted?: boolean,
  useApiCache?: boolean
}

export type IMenuItem = {
  item: IMenuItemElement,
  children: IMenuItem[]
}

export type IMenuItemRoute = {
  element: any,
  name: string,
  path: string
}

export type BreadcrumbInfo = {
  pathname: string,
  name?: string,
  active: boolean
}

export type MenuStructureItem = {
  component: any,
  name: string,
  to: string,
  icon?: any,
  items?: MenuStructureItem[]
}

export function FillRoutesFromMenuItem(routes: IMenuItemRoute[], menuItem: IMenuItem,lazyLoadElement: boolean = true) {
  let element = (lazyLoadElement) ? React.lazy(() => import(`../pages/${menuItem.item.virtualPath ?? "Home"}`).catch((err) => {
    return {
      default: () => (menuItem.children.length > 0) ? <ParentNavigationPage parentItem={menuItem} />
        : <GenericPage name={t('features.' + menuItem.item.id)??menuItem.item.name} />
    }
  })) : undefined;

  let routeItem = {
    element: element,
    name: menuItem.item.name,
    path: '/' + menuItem.item.virtualPath 
  }
  routes.push(routeItem);
  if (menuItem.children.length > 0) {
    menuItem.children.forEach((child: IMenuItem) => {
      FillRoutesFromMenuItem(routes, child);
    })
  }
}

export function FillMenuStructureFromMenuItem(menuStructure: MenuStructureItem[], menuItem: IMenuItem, includePath: boolean = true) {
  let itemImg = undefined;
  try{itemImg = require(`../assets/images/${menuItem.item.menuIconPath}`);}
  catch{ console.warn(`../assets/images/${menuItem.item.menuIconPath} cannot be found.`)}
  let mainMenuItem: MenuStructureItem = {
    component: (menuItem.children.length > 0) ? CNavGroup: CNavItem,
    name: (menuItem.children.length > 0) ? menuItem.item.name.toUpperCase() : menuItem.item.name,
    to: (includePath) ? menuItem.item.virtualPath ?? '/' : "#",
    icon: (itemImg) ? <img src={itemImg} alt={menuItem.item.name} className="sidebar-icon" />  : undefined
  }

  if (menuItem.children.length > 0) {
    mainMenuItem.items = []
    menuItem.children.forEach(child => {
      let childMenuItem: MenuStructureItem = {
        component: CNavItem,
        name: child.item.name,
        to: (includePath) ? child.item.virtualPath ?? '/' : "#",
      }
      mainMenuItem.items?.push(childMenuItem);
    });
  }
  menuStructure.push(mainMenuItem);
}


export function PopulateChildMenuItems(parentItem: IMenuItem,index?: number,isForSideBar: boolean = false, sideBarReduced: boolean = false) {  
  return <React.Fragment key={index}>
    {
      (isForSideBar && parentItem.children.length === 0) ? null : (isForSideBar ? (sideBarReduced ?
        <CTooltip content={t('features.' + parentItem.item.id) ?? parentItem.item.name} placement="right">
          <div data-test-id={`${parentItem.item.virtualPath}-parent-menu-item-reduced`} style={{ display: 'flex', alignItems: 'center', margin: '0px 8px', height: '34px', cursor: 'pointer' }}>
            <span style={{ width: '24px', height: '2px', backgroundColor: '#fff' }}></span>
          </div>
        </CTooltip>
        : <span data-test-id={`${parentItem.item.virtualPath}-parent-menu-item-expanded`} className="menu-item-parent">{t('features.' + parentItem.item.id)??parentItem.item.name}</span>
      ) : null  )
    }
    {      
      parentItem.children.map((item: IMenuItem, index: number) => {
        let childItemImg = undefined;
        try{childItemImg = require(`../assets/images/${item.item.iconPath ?? item.item.menuIconPath ?? "menu-icons/settings.png"}`);}
        catch{
          childItemImg = require("../assets/images/menu-icons/settings.png");
          console.warn(`../assets/images/${item.item.iconPath ?? item.item.menuIconPath} cannot be found.`)
        }
        return (isForSideBar) ?  <SideBarMenuItem item={item} key={index} imagePath={childItemImg} /> : <MenuItem item={item} key={index} imagePath={childItemImg} />
      })
    }
  </React.Fragment>
}

export function GetItemFromList(selectedItems: IMenuItem[], id: string): IMenuItemElement | null{
  let result = null;
  if(selectedItems){
    selectedItems.forEach(item => {
      if(item  && item.item && item.item.id === id){
        result = item.item;
      }
      else{        
        if(item  && item.children && item.children.length>0){          
            if(!!GetItemFromList(item.children,id)){
              result = GetItemFromList(item.children,id);
            }
        }        
      }  
    })
  }
  return result;
}


export function FillFeatureOptionsFromMenuItem(options: Option[], menuItem: IMenuItem, selectedItems: IMenuItem[]) {
  let option: Option = {
    value: menuItem.item.id,
    text: menuItem.item.name,
    label: (menuItem.children.length > 0) ?  menuItem.item.name : undefined,
    order: menuItem.item.displayOrder,
    selected: (menuItem.children.length > 0) ? false : !!GetItemFromList(selectedItems,menuItem.item.id)
  }

  if (menuItem.children.length > 0) {
    option.options = [];
    menuItem.children.forEach(child => {
      let childoption: Option = {
        value: child.item.id,
        text: child.item.name,
        label: (child.children.length > 0) ?  child.item.name : undefined,
        order: child.item.displayOrder,
        selected: !!GetItemFromList(selectedItems,child.item.id)
      }
      option.options?.push(childoption);
    });
  }
  options.push(option);
}

export function FillPermissionOptionsFromMenuItem(options: Option[], menuItem: IMenuItem, selectedItems: IMenuItemElement[]) {
  let option: Option = {
    value: menuItem.item.id,
    text: menuItem.item.name,
    label: (menuItem.children.length > 0) ?  menuItem.item.name : undefined,
    order: menuItem.item.displayOrder,
    selected: false
  }

  if (menuItem.children.length > 0) {
    option.options = [];
    menuItem.children.forEach(child => {
      let childoption: Option = {
        value: child.item.id,
        text: child.item.name,
        label: (child.children.length > 0) ?  child.item.name : undefined,
        order: child.item.displayOrder,
        selected: selectedItems.filter(p=> p.id === child.item.id).length > 0
      }
      option.options?.push(childoption);
    });
  }
  options.push(option);
}

export function IsSPAModeEnabled(claims: KeyValuePair[]): boolean {
    return (claims?.filter((p: KeyValuePair)=>p.key === "spa_mode_enabled")[0]??[{ key:"spa_mode_enabled", value:"false" }][0]).value === "true";
}

export function IsSideBarReducedByDefault(claims: KeyValuePair[]): boolean {
  return (claims?.filter((p: KeyValuePair)=>p.key === "minimize_sidebar_by_default")[0]??[{ key:"minimize_sidebar_by_default", value:"false" }][0]).value === "true";
}

export type PatientPathType = "PatientDetail" 
| "PatientEncounter" 
| "PatientAdmission" 
| "PatientChart"
;

export function RedirectToPatient(patientId: string, 
                                  org: KeyValuePair, 
                                  firstName: string, 
                                  lastName: string, 
                                  claims: any, 
                                  globalInfo: GlobalInfo | undefined,
                                  patientPart: string, 
                                  virtualPath: string, 
                                  pathType: PatientPathType,
                                  patient?: any) {
  if (IsSPAModeEnabled(claims)) {
    const patientItem: IMenuItem = {
      item: {
        id: `${patientPart}-${patientId}-${org?.key}`,
        entityid: patientId,
        name: `${firstName??""} ${lastName??""}`,
        badgeText: getInitials(`${firstName??""} ${lastName??""}`),
        props: { patientId: patientId , orgId: org?.key, firstname: firstName , lastName: lastName, patient: patient},
        virtualPath: virtualPath,
        tooltipText: org?.value,
        type: pathType
      },
      children: []
    }
    globalInfo?.replaceTab(patientItem)
  } else {
    window.location.replace(`/${virtualPath}/${patientId}/${org?.key}`)
  }

}

export function RedirectToNote(
    claims: any,
    encounterId: string,
    encounterTypeId: string,
    firstname: string,
    lastName: string,
    patientId: string,
    globalInfo?: GlobalInfo    
) {
  let virtualPath: string = 'Physician/ProgressNote';
  let type: IMenuItemType = 'ProgressNote';
      switch (encounterTypeId) { // todo: move this config into the config.json
        case configData.TEMPLATES.ANNUAL.typeId:
            virtualPath = 'Physician/AnnualWellnessVisitNote';
            type = 'AnnualWellnessVisitNote';
            break;

        case configData.TEMPLATES.CHRONIC.typeId:
            virtualPath = 'Physician/ChronicCareManagementNote';
            type = 'ChronicCareManagementNote';
            break;

        case configData.TEMPLATES.BIOPSYCHOSOCIAL_ASSESSMENT.typeId:
            virtualPath = 'Physician/BiopsychosocialAssessmentNote';
            type = 'BiopsychosocialAssessmentNote';
            break;

        case configData.TEMPLATES.LCSW.typeId:
            virtualPath = 'Physician/LCSWNote';
            type = 'LCSWNote';
            break;

        case configData.TEMPLATES.LCSW_THERAPY_SERVICES.typeId:
            virtualPath = 'Physician/LCSWTherapyServicesNote';
            type = 'LCSWTherapyServicesNote';
            break;

        case configData.TEMPLATES.BAWMS.typeId:
          virtualPath = 'Physician/BAWMSNote';
          type = 'BAWMSNote';
          break;

        case configData.TEMPLATES.BHPWMS.typeId:
          virtualPath = 'Physician/BHPWMSNote';
          type = 'BHPWMSNote';
          break;

        case configData.TEMPLATES.DEPRESSION.typeId:
          virtualPath = 'Physician/DepressionNote';
          type = 'DepressionNote';
          break;
          
        case configData.TEMPLATES.CHARGE_CAPTURE.typeId:
          virtualPath = 'Physician/ChargeCaptureNote';
          type = 'ChargeCaptureNote';
          break;

        case configData.TEMPLATES.WOUND_CARE.typeId:
          virtualPath = 'Physician/WoundCareNote';
          type = 'WoundCareNote';
          break;

        case configData.TEMPLATES.SPECTRUM_WOUND_CARE.typeId:
          virtualPath = 'Physician/Note/SPECTRUM_WOUND_CARE';
          type = 'SpectrumWoundCareNote';
          break;

        case configData.TEMPLATES.PSYCHOLOGY.typeId:
          virtualPath = 'Physician/PsychologyNote';
          type = 'PsychologyNote';
          break;
        case configData.TEMPLATES.PSYCHOLOGY_SPECTRUM.typeId:
          virtualPath = 'Physician/Note/PSYCHOLOGY_SPECTRUM';
          type = 'SpectrumPsychologyNote';
          break;
        case configData.TEMPLATES.PSYCHIATRY.typeId:
          virtualPath = 'Physician/PsychiatryNote';
          type = 'PsychiatryNote';
          break;

        case configData.TEMPLATES.THRIVE_PSYCHIATRY.typeId:
          virtualPath = 'Physician/Note/THRIVE_PSYCHIATRY';
          type = 'ThrivePsychiatryNote';
          break;
        case configData.TEMPLATES.THRIVE_PSYCHIATRY_ADMISSION.typeId:
          virtualPath = 'Physician/Note/THRIVE_PSYCHIATRY_ADMISSION';
          type = 'ThrivePsychiatryAdmission';
          break;

        case configData.TEMPLATES.PSYCHOLOGY_ADMISSION_INTAKE.typeId:
          virtualPath = 'Physician/Note/PSYCHOLOGY_ADMISSION_INTAKE';
          type = 'PsychologyAdmissionIntakeNote';
          break;

        case configData.TEMPLATES.PSYCHOLOGY_CAPACITY.typeId:
          virtualPath = 'Physician/Note/PSYCHOLOGY_CAPACITY';
          type = 'PsychologyCapacityNote';
          break;

        case configData.TEMPLATES.THRIVE_PSYCHOLOGY.typeId:
          virtualPath = 'Physician/Note/THRIVE_PSYCHOLOGY';
          type = 'ThrivePsychologyNote';
          break;
        case configData.TEMPLATES.THRIVE_PSYCHOLOGY_ADMISSION.typeId:
          virtualPath = 'Physician/Note/THRIVE_PSYCHOLOGY_ADMISSION';
          type = 'ThrivePsychologyAdmission';
          break;
        case configData.TEMPLATES.THRIVE_PSYCHOLOGY_CAPACITY.typeId:
          virtualPath = 'Physician/Note/THRIVE_PSYCHOLOGY_CAPACITY';
          type = 'ThrivePsychologyCapacity';
          break;

        case configData.TEMPLATES.REHAB.typeId:
          virtualPath = 'Physician/Note/REHAB';
          type = 'RehabNote';
          break;

        case configData.TEMPLATES.COGNITIVE.typeId:
            virtualPath = 'Physician/Note/COGNITIVE';
            type = 'CognitiveNote';
            break;

        case configData.TEMPLATES.TCM.typeId:
            virtualPath = 'Physician/Note/TCM';
            type = 'TCMNote';
            break;

        case configData.TEMPLATES.ENCOUNTER.typeId:
          virtualPath = 'Physician/Note/ENCOUNTER';
          type = 'EncounterNote';
          break;

        case configData.TEMPLATES.SOAP.typeId:
          virtualPath = 'Physician/Note/SOAP';
          type = 'SoapNote';
          break;

        case configData.TEMPLATES.ON_CALL.typeId:
          virtualPath = 'Physician/Note/ON_CALL';
          type = 'OnCallNote';
          break;

        case configData.TEMPLATES.DISCHARGE_SUMMARY.typeId:
          virtualPath = 'Physician/Note/DISCHARGE_SUMMARY';
          type = 'DischargeSummaryNote';
          break;
        
        case configData.TEMPLATES.PSYCH_PROVIDER.typeId:
          virtualPath = 'Physician/Note/PSYCH_PROVIDER';
          type = 'PsychProviderNote';
          break;

        case configData.TEMPLATES.BAWOMS.typeId:
          virtualPath = 'Physician/Note/BAWOMS';
          type = 'BAWOMSNote';
          break;

        case configData.TEMPLATES.BAWMS_SPECTRUM.typeId:
          virtualPath = 'Physician/Note/BAWMS_SPECTRUM';
          type = 'SpectrumBAWMSNote';
          break;
        case configData.TEMPLATES.CHRONIC_CONDITION.typeId:
          virtualPath = 'Physician/Note/CHRONIC_CONDITION';
          type = 'ChronicConditionNote';
          break;
        case configData.TEMPLATES.UNSTRUCTURED_ON_CALL.typeId:
          virtualPath = 'Physician/Note/UNSTRUCTURED_ON_CALL';
          type = 'UnstructuredOnCallNote';
          break;
        case configData.TEMPLATES.HOME_HEALTH.typeId:
          virtualPath = 'Physician/Note/HOME_HEALTH';
          type = 'HomeHealthCertNote';
          break;
        case configData.TEMPLATES.MENTAL_BPS.typeId:
          virtualPath = 'Physician/Note/MENTAL_BPS';
          type = 'MentalBiopsychosocialNote';
          break;
        case configData.TEMPLATES.MENTAL_WEEKLY.typeId:
          virtualPath = 'Physician/Note/MENTAL_WEEKLY';
          type = 'MentalHealthWeeklyNote';
          break;
        case configData.TEMPLATES.FAMILY_THERAPY.typeId:
          virtualPath = 'Physician/Note/FAMILY_THERAPY';
          type = 'FamilyTherapyNote';
          break;
        case configData.TEMPLATES.CRISIS.typeId:
          virtualPath = 'Physician/Note/CRISIS';
          type = 'CrisisNote';
          break;
        case configData.TEMPLATES.RESPIRATORY.typeId:
          virtualPath = 'Physician/Note/RESPIRATORY';
          type = 'RespiratoryNote';
          break;
        case configData.TEMPLATES.GROUP_THERAPY.typeId:
          virtualPath = 'Physician/Note/GROUP_THERAPY';
          type = 'GroupTherapyNote';
          break;
        case configData.TEMPLATES.PMR_PAIN_CONSULT.typeId:
          virtualPath = 'Physician/Note/PMR_PAIN_CONSULT';
          type = 'PMRPainConsultNote';
          break;
        case configData.TEMPLATES.SNF_SUBSEQUENT_VISIT.typeId:
          virtualPath = 'Physician/Note/SNF_SUBSEQUENT_VISIT';
          type = 'SNFSubsequentVisitNote';
          break;
        case configData.TEMPLATES.PAIN_MANAGEMENT_CONSULT.typeId:
          virtualPath = 'Physician/Note/PAIN_MANAGEMENT_CONSULT';
          type = 'PainManagementConsultNote';
          break;
        case configData.TEMPLATES.READMIT_RTA.typeId:
          virtualPath = 'Physician/Note/READMIT_RTA';
          type = 'ReAdmissionRTANote';
          break;
        case configData.TEMPLATES.ALF_INITIAL_EVAL.typeId:
          virtualPath = 'Physician/Note/ALF_INITIAL_EVAL';
          type = 'ALFInitialEvalNote';
          break;
        case configData.TEMPLATES.LTC_SUBSEQUENT.typeId:
          virtualPath = 'Physician/Note/LTC_SUBSEQUENT';
          type = 'LTCSubsequentNote';
          break;
        case configData.TEMPLATES.ALF_SUBSEQUENT.typeId:
          virtualPath = 'Physician/Note/ALF_SUBSEQUENT';
          type = 'ALFSubsequentNote';
          break;
        case configData.TEMPLATES.PHYSICIAN_VISIT.typeId:
          virtualPath = 'Physician/Note/PHYSICIAN_VISIT';
          type = 'PhysicianVisitNote';
          break;
    }
    if (IsSPAModeEnabled(claims)) {
        let encounterItem: IMenuItem = {
            item: {
                id: `${encounterItemPrefixKey}-${encounterId}`,
                entityid: patientId,
                props: {
                    encounterId,
                    firstname,
                    lastName
                },
                name: `${firstname} ${lastName}`,
                badgeText: getInitials(`${firstname} ${lastName}`),
                virtualPath,
                type
            },
            children: [],
        };
        globalInfo?.replaceTab(encounterItem);
    } else {
      window.location.replace(`/${virtualPath}/${encounterId}`)
    }
}

export function RedirectToAppointmentTeleHealth(claims: any, roomName: string, globalInfo?: GlobalInfo) {

  if (IsSPAModeEnabled(claims)) {
    let encounterItem: IMenuItem = {
      item: {
        id: 'telehealth',
        entityid: 'telehealth',
        name: "Tele Health",
        props: { roomName: roomName },
        type: "TeleHealth",
        virtualPath: 'TeleHealth'
      },
      children: []
    }
    globalInfo?.addTab(encounterItem)
  } else {
    window.location.replace(`/TeleHealth/${roomName}`)
  }

}

export function RedirectToTeleHealthSection(claims: any, roomName: string, encounterId: string, orgId: string, patientId: string, patientName: string, globalInfo?: GlobalInfo) {

  if (IsSPAModeEnabled(claims)) {
    let encounterItem: IMenuItem = {
      item: {
        id: telehealthItemKey + roomName,
        entityid: telehealthItemKey + roomName,
        name: `TeleHealth - ${patientName}`,
        props: { section: roomName, encounterId, orgId, patientId },
        type: "TeleHealthSection",
        virtualPath: 'TeleHealthSection'
      },
      children: []
    }
    globalInfo?.addTab(encounterItem)
  } else {
    window.location.replace(`/TeleHealth/${roomName}`)
  }

}

export function RedirectToPatientList(claims: any, globalInfo?: GlobalInfo) {
  if (IsSPAModeEnabled(claims)) {
    let patientListItem: IMenuItem = {
      item: {
        id: patientListItemId,
        entityid: patientListItemId,
        name: t(`features.${patientListItemId}`),
        virtualPath: 'PatientList'
      },
      children: []
    }
    globalInfo?.addTab(patientListItem)
  } else {
    window.location.replace('/PatientList')
  }
}

export function RedirectToRounding(claims: any, globalInfo?: GlobalInfo) {
  if (IsSPAModeEnabled(claims)) {
    let roundingListItem: IMenuItem = {
      item: {
        id: roundingItemId,
        entityid: roundingItemId,
        name: t(`features.${roundingItemId}`),
        virtualPath: 'Rounding'
      },
      children: []
    }
    globalInfo?.addTab(roundingListItem)
  } else {
    window.location.replace('/Rounding')
  }
}

export const getInitials = (str: string): string => {
  return str
    .split(" ")
    .map(word => word.charAt(0).toUpperCase())
    .join("");
}

export const addToDeletedTab = (item: IMenuItem, closedTabs: IMenuItem[]): IMenuItem[] => {
  if (closedTabs.filter((el: IMenuItem) => el.item.id === item.item.id).length === 1 && item.item.id !== dashboardItemId) {
    let closedTabsRemoveIndex = closedTabs.map((el: IMenuItem) => el.item.id).indexOf(item.item.id);
    ~closedTabsRemoveIndex && closedTabs.splice(closedTabsRemoveIndex, 1);
  }
  closedTabs.unshift(item);
  return closedTabs;
}

export function RedirectToProviderChat(claims: any, globalInfo?: GlobalInfo, blobFile?: any, fileAttachment?: File|null, chatId?: string|null, type?: number|null, patientId?: string|null, isNewChat?: null|boolean) {
  if (IsSPAModeEnabled(claims)) {
    let secureEmail: IMenuItem = {
      item: {
        id: chatProviderItemId,
        entityid: chatProviderItemId,
        props: {blobFile, fileAttachment, chatId, type, patientId, isNewChat},
        name: t(`features.${chatProviderItemId}`),
        virtualPath: 'provider-chat/Chat'
      },
      children: []
    }
    globalInfo?.replaceTab(secureEmail)
  } else {
    window.location.replace('/provider-chat')
  }
}