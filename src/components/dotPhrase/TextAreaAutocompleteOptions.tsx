interface ITextAreaAutocompleteOptionsProps {
  textAreaRef: any,
  listWrapperRef: any,
  options: string[],
  selected: string,
  onClickOptionHandler: (key:string) => void,
  dotPhraseLibrary: Record<string, string>
}

const TextAreaAutocompleteOptions = ({
  textAreaRef,
  listWrapperRef,
  options,
  selected,
  onClickOptionHandler,
  dotPhraseLibrary
}:ITextAreaAutocompleteOptionsProps) => {
  return (
    <div 
      ref={listWrapperRef} 
      style={{
        position: "absolute",
        top: 'calc(100% - 1px)',
        width: textAreaRef.current?.offsetWidth ?? '100%',
        left: 0,
        zIndex: 10000,
        backgroundColor: '#ffffff',
        border: '1px solid #000000',
        boxShadow: '0px 3px 8px -1px rgba(0,0,0,0.2)',
        maxHeight: 92, // 5 items visible without scroll
        overflowY: "scroll"
      }}
    >
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {options.map(option => {
          return (
            <li key={option}
              style={{
                cursor: "pointer",
                backgroundColor: option === selected ? '#f5f5f5' : "#ffffff", 
                color: "#000000",
                display: 'flex'
              }}
              onClick={() => onClickOptionHandler(option)}
            >
              <span style={{ marginRight: '10px', whiteSpace: 'nowrap', fontWeight: 'bold' }}>{option}</span>
              <span style={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', flexGrow: 1 }}>{dotPhraseLibrary[option]}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default TextAreaAutocompleteOptions