import { ReactNode } from 'react';
import { Wrapper, StyledHeadline } from './Headline.style';
import { Tooltip } from '@mui/material';

interface IHeadline {
  title: string,
  children?: ReactNode,
  overflowEllipsis?: boolean
}

function Headline({ title, children, overflowEllipsis }: IHeadline) {
  return (
    <Wrapper>
      <Tooltip title={overflowEllipsis ? title : ''}>
        <StyledHeadline className={overflowEllipsis ? 'overflow' : ''}>{title}</StyledHeadline>
      </Tooltip>
      {children}
    </Wrapper>
  )
}

export default Headline;