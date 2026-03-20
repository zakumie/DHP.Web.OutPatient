import { useState } from 'react';

export interface EditableSpanProps{
    initialValue: string,
    color: string,
    fontSize: number,
    onSave: (value: string) => void
}
const EditableSpan = ({ initialValue, color, fontSize, onSave }: EditableSpanProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue);

  const handleSave = () => {
    setIsEditing(false);
    if (onSave && initialValue !== value) {
      onSave(value);
    }
  };

  return isEditing ? (
    <input
      type="text"
      value={value}
      onChange={(e) => {
        if (e.target.value.length <= 100) {
          setValue(e.target.value);
        }
      }}
      onBlur={handleSave}
      maxLength={100}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          handleSave();
        }
      }}
      autoFocus
      style={{
        fontSize: fontSize,
        marginLeft: 10,
        color: color,
        backgroundColor: 'transparent',
        border: '1px solid white',
        borderRadius: 4,
        width: '100%'
      }}
    />
  ) : (
    <span
      className="bold"
      style={{ fontSize: fontSize, marginLeft: 10, color: color, cursor: 'pointer', width: '100%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
      onClick={() => setIsEditing(true)}
    >
      {value}
    </span>
  );
};

export default EditableSpan;
