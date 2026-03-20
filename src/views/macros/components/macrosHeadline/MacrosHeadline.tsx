import { ReactNode } from 'react';
import { Wrapper, Headline } from './MacrosHeadline.style';

interface IMacrosHeadline {
  title: string,
  children?: ReactNode
}

const MacrosHeadline = ({title, children}: IMacrosHeadline) => {
  return (
    <Wrapper>
      <Headline>{title}</Headline>
      {children}
    </Wrapper>
  )
}

export default MacrosHeadline;