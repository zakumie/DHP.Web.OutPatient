import { ReactElement, memo } from 'react';
import { Tab, Tabs } from "@mui/material"

interface AppTabsProps {
    tabsClassName: string;
    activeValue: number;
    tabs: AppTab[],
    labeluppercase?: boolean
    variant?: "fullWidth" | "standard" | "scrollable"
    centered?: boolean
}

export interface AppTabItem {
    label: string,
    id?: string,
    props?: any
}

export interface AppTab {
    label: string | ReactElement;
    value: number;
    id?: string,
    onClick?: () => void;
    disabled?: boolean
}

export const NewTabs = (labels: (string | ReactElement)[], changeFn?: (index: number) => void) => {
    const newTabs: Array<AppTab> = [];
    labels.forEach((label, i) => {
        let newTab: AppTab = {
            value: i + 1,
            onClick: changeFn ? () => { changeFn(i + 1) } : undefined,
            label: label
        };
        newTabs.push(newTab);
    });
    return newTabs;
};

export const NewTabsWithIds = (tabItems: AppTabItem[], changeFn?: (index: number) => void) => {
    const newTabs: Array<AppTab> = []
    tabItems.forEach((tabItem, i) => {
        const newTab: AppTab = {
            label: tabItem.label,
            value: i + 1,
            id: tabItem.id,
            onClick: changeFn ? () => { changeFn(i + 1) } : undefined
        }
        newTabs.push(newTab)
    })
    return newTabs
}

export const AppTabs = memo(({tabsClassName, activeValue, tabs, centered, variant, labeluppercase = true}: AppTabsProps) => {
    return (
        <Tabs
            value={activeValue}
            className={tabsClassName}
            style={{backgroundColor: 'white'}}
            centered={centered}
            variant={variant}
            scrollButtons="auto"
            allowScrollButtonsMobile
            aria-label="scrollable auto tabs"
        >
            {
                tabs.map((tab, index) => (
                    <Tab
                        data-test-id={`${tab.label}-tab`}
                        disabled={tab.disabled}
                        key={index}
                        id={tab.id}
                        label={tab.label}
                        value={tab.value} 
                        onClick={tab.onClick}
                    />
                ))
            }
        </Tabs>
    )

})