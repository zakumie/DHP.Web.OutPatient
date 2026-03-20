import styled from "styled-components"

export const CustomFlexCard = styled.div`
padding: 10px;
border-radius: 5px;
background-color: #f4f4f4;
display: flex;
flex-direction: column;
justify-content: center;
align-items: center;
`

export const FlexCard = styled.div`
border-radius: 5px;
background-color: #fff;
display: flex;
flex-direction: column;
justify-content: center;
align-items: center;
border: solid 1px #ccc;

&.selected-outlined {
  border: solid 2px #1D8AB5
}

&.selected-solid {
  background-color: #1D8AB5;
  color: white;
}

&.disabled {
  background-color: #eee;
  opacity: 0.6;
  cursor: not-allowed;
}
`

export const CustomCard = styled.div`
padding: 10px;
border-radius: 5px;
background-color: #f4f4f4;
`

export const MainCard = styled.div`
padding: 10px;
border-radius: 5px;
background-color: #1184b1;
display: flex;
flex-direction: column;
justify-content: center;
align-items: center;
`

export const CardHeader = styled.div`
color: #179ad3;
padding-bottom: 5px;
font-size: 14px;
font-weight: bold;
`;


export const FilterButton = styled.button`
  background-color: transparent;
  border: none;
  color: gray;
  margin-right: 5px;  
  cursor: pointer;
  opacity: .5;
  padding: 5px 5px;
  min-width: 85px;
  font-size: 12px;
  transition: background-color 0.3s, color 0.3s;
  padding: 7px;
  cursor: pointer;
  title: Click to filter;
  border-radius: 5px;
  color: white;
  background-color: #5d738c;
  display: inline-block;

  &.active {
    opacity:1;
  }
`;

export const DashboardButton = styled.div`
    border: 1px solid #D5D8DE;
    color: gray;
    margin-right: 12px;  
    min-width: fit-content;
    font-size: 11px;
    transition: background-color 0.3s, color 0.3s;
    background-color: #F5F7FA;
    font-weight: 400;
    padding: 5px 6.5px;
    border-radius: 5px;
    color: #5D738C;
    display: inline-flex;
    align-items: center;

    &.selectable { 
        cursor: pointer;
        transition: 0.3s;
        &:hover {
            background-color: #F5F7FA;
            color: #0070E4;
            opacity: 0.9;
        }
    }

    &.active {
        opacity:1;
        background-color: #F5F7FA;
        border: 1px solid #0070E4;
        font-weight: 700;
        color: #0070E4;
    }

    &.isNull {
        pointer-events: none;
        cursor: not-allowed;
    }

    &.disabled {
        pointer-events: none;
        cursor: not-allowed;
        background-color: #e1e2e2;
    }
`;

export const DashboardLabel = styled.div`
    border: none;
    color: gray;
    margin-right: 2.5px;  
    min-width: fit-content;
    font-size: 11px;
    transition: background-color 0.3s, color 0.3s;
    background-color: white;
    font-weight: 400;
    padding: 5px 6.5px;
    border-radius: 5px;
    color: #5D738C;
    display: inline-block;
`;

export const DashboardCard = styled.div`
    border-radius: 5px;
    background-color: #fff;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    font-size: 12px;
    padding: 6.5px 8px;
    margin: 5px;

    &.selectable {
        background-color: #F5F6F7;
        cursor: pointer;
        font-size: 12px;
        transition: 0.3s;
        &:hover {
            background-color: #DDF6FF;
            color: #2890B8;
            opacity: 0.9;
        }
    }

    &.selectable-disabled {
        background-color: #F5F6F7;
        font-size: 12px;
    }

    &.selected {
        background-color: #DDF6FF;
        color: #2890B8;
        font-weight: 900;
    }
`

export const GridCell = styled.td`
  max-width: 120px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;