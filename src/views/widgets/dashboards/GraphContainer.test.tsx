import { render, screen } from "@testing-library/react"
import { GraphContainer, ChartType } from "./GraphContainer";

test("If sortable property is false, no sort icon should render", () => {
    render(
        <GraphContainer
            header="Test Graph Container"
            chartType={ChartType.BAR}
            data={[]}
            isLoading={false}
            sortable={false}
        />
    )
    const sortIcon = screen.queryByTestId("sortericon");
    expect(sortIcon).not.toBeInTheDocument();
})

// TEST SORT ICON CLICKABLE

test("If sortable, renders with neutral sort Icon", () => {
    render(
        <GraphContainer
            header="Test Graph Container"
            chartType={ChartType.BAR}
            data={[]}
            isLoading={false}
            sortable
        />
    );
    const neutralSortIcon = screen.queryByTestId("sorterneutral");
    expect(neutralSortIcon).toBeInTheDocument();
    const graphContainerHeader = screen.queryByText("Test Graph Container")
    expect(graphContainerHeader).toBeInTheDocument();
});

test("With One Click, Render upward sort Icon", () => {
    render(
        <GraphContainer
            header="Test Graph Container"
            chartType={ChartType.BAR}
            data={[]}
            isLoading={false}
            sortable
        />
    );
    const sorterIcon = screen.queryByTestId("sortericon");
    sorterIcon?.click();
    const upSortIcon = screen.queryByTestId("sorterup");
    expect(upSortIcon).toBeInTheDocument();
})

test("With Two Clicks, Render downward sort Icon", () => {
    render(
        <GraphContainer
            header="Test Graph Container"
            chartType={ChartType.BAR}
            data={[]}
            isLoading={false}
            sortable
        />
    );
    const sorterIcon = screen.queryByTestId("sortericon");
    sorterIcon?.click();
    sorterIcon?.click();
    const downSortIcon = screen.queryByTestId("sorterdown");
    expect(downSortIcon).toBeInTheDocument();
});

// Test LOADING

test("If loading, only render Spinner", () => {
    render(
        <GraphContainer
            header="Test Graph Container"
            chartType={ChartType.BAR}
            data={[]}
            isLoading
        />
    );
    const spinner = screen.queryByTestId("graphContainerSpinner");
    expect(spinner).toBeInTheDocument();
})