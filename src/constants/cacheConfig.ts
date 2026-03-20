export const CACHE_CONFIG = [
    // Scheduler
    {
        virtualPathPattern: "Organization/Scheduler",
        keepMounted: true,
        apiCache: true
    },
    {
        virtualPathPattern: "Physician/Scheduler",
        keepMounted: true,
        apiCache: true
    },
    // Power BI - keep mounted (HTML cache)
    {
        virtualPathPattern: "power-bi/",
        keepMounted: true,
        apiCache: false
    },
    // Patient pages - API cache only
    {
        virtualPathPattern: "patient/",
        keepMounted: false,
        apiCache: true
    },
    {
        virtualPathPattern: "Physician/PatientProfile",
        keepMounted: false,
        apiCache: true
    },
    // Notes & Progress notes - API cache only
    {
        virtualPathPattern: "Physician/ProgressNote",
        keepMounted: false,
        apiCache: true
    },
    {
        virtualPathPattern: "Physician/Note",
        keepMounted: false,
        apiCache: true
    },
    {
        virtualPathPattern: "Physician/AnnualWellnessVisitNote",
        keepMounted: false,
        apiCache: true
    },
    {
        virtualPathPattern: "Physician/ChronicCareManagementNote",
        keepMounted: false,
        apiCache: true
    },
    {
        virtualPathPattern: "Physician/BiopsychosocialAssessmentNote",
        keepMounted: false,
        apiCache: true
    },
    {
        virtualPathPattern: "Physician/LCSWNote",
        keepMounted: false,
        apiCache: true
    },
    {
        virtualPathPattern: "Physician/LCSWTherapyServicesNote",
        keepMounted: false,
        apiCache: true
    },
    {
        virtualPathPattern: "Physician/BAWMSNote",
        keepMounted: false,
        apiCache: true
    },
    {
        virtualPathPattern: "Physician/BHPWMSNote",
        keepMounted: false,
        apiCache: true
    },
    {
        virtualPathPattern: "Physician/BAWOMSNote",
        keepMounted: false,
        apiCache: true
    },
    {
        virtualPathPattern: "Physician/SpectrumBAWMSNote",
        keepMounted: false,
        apiCache: true
    },
    {
        virtualPathPattern: "Physician/DepressionNote",
        keepMounted: false,
        apiCache: true
    },
    {
        virtualPathPattern: "Physician/ChargeCaptureNote",
        keepMounted: false,
        apiCache: true
    },
    {
        virtualPathPattern: "Physician/WoundCareNote",
        keepMounted: false,
        apiCache: true
    },
    {
        virtualPathPattern: "Physician/PsychologyNote",
        keepMounted: false,
        apiCache: true
    },
    {
        virtualPathPattern: "Physician/PsychiatryNote",
        keepMounted: false,
        apiCache: true
    },
    // Dashboard
    {
        virtualPathPattern: "CCM/index",
        keepMounted: true,
        apiCache: true
    },
    {
        virtualPathPattern: "CQMDashboard",
        keepMounted: true,
        apiCache: true
    },
    {
        virtualPathPattern: "RvuDashboard",
        keepMounted: true,
        apiCache: true
    },
    {
        virtualPathPattern: "ComplianceDashboard",
        keepMounted: true,
        apiCache: true
    },
    {
        virtualPathPattern: "CensusDashboard",
        keepMounted: true,
        apiCache: true
    },
    {
        virtualPathPattern: "VerificationDashboard/index",
        keepMounted: true,
        apiCache: true
    },
    // Patient list - Cache both HTML and API
    {
        virtualPathPattern: "PatientList",
        keepMounted: true,
        apiCache: true
    },
];

export function getCacheConfig(virtualPath: string) {
  const match = CACHE_CONFIG.find(c => 
    virtualPath.startsWith(c.virtualPathPattern)
  );
  return match ?? { keepMounted: false, apiCache: false };
}