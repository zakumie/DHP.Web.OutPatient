import styled from "styled-components";

const H3Title = styled.h3`
padding: .5em 0;
margin: 0;
color: #333;
`

function PageTitle(props: {title: string}) {
  return (
    <H3Title>
      {props.title}
    </H3Title>
  );
}

export default PageTitle;
