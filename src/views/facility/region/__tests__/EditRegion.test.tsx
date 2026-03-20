import { render, screen } from "@testing-library/react"
import EditRegion from "../EditRegion"
import { EmployedByOrgRegion } from "services/OrganizationService"

const createTestRegion = (facilties: string[] | null): EmployedByOrgRegion => ({
    id: "00000000-0000-0000-0000-000000000000",
    employedByOrgId: "00000000-0000-0000-0000-000000000000",
    regionName: "Test Region",
    linkedFacilities: facilties
})

test("Region has linked facilities", () => {
    const testRegionWithLinkedFacilities = createTestRegion(["Test Facility One", "Test Facility Two"])
    render(
        <EditRegion
            visible
            region={testRegionWithLinkedFacilities}
            fetchData={async () => {}}
            handleClose={() => {}}
        />
    );
    const linkedFacilitiesHeader = screen.queryByTestId("linked-facilities-header")
    expect(linkedFacilitiesHeader).toBeInTheDocument();
    const facilityOneChip = screen.queryByText("Test Facility One")
    const facilityTwoChip = screen.queryByText("Test Facility Two")
    expect(facilityOneChip).toBeInTheDocument();
    expect(facilityTwoChip).toBeInTheDocument();
});

test("Region has no linked facilties", () => {
    const testRegionNoLinkedFacilities = createTestRegion([])
    render(
        <EditRegion
            visible
            region={testRegionNoLinkedFacilities}
            fetchData={async () => {}}
            handleClose={() => {}}
        />
    );
    const linkedFacilitiesHeader = screen.queryByTestId("linked-facilities-header")
    expect(linkedFacilitiesHeader).not.toBeInTheDocument();
})

test("Region linked facilities is null", () => {
    const testRegionLinkedFacilitiesNull = createTestRegion(null)
    render(
        <EditRegion
            visible
            region={testRegionLinkedFacilitiesNull}
            fetchData={async () => {}}
            handleClose={() => {}}
        />
    );
    const linkedFacilitiesHeader = screen.queryByTestId("linked-facilities-header")
    expect(linkedFacilitiesHeader).not.toBeInTheDocument();
})