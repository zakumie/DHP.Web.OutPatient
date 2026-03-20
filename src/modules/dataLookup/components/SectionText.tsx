type SectionTextProps = {
    textArray: string[];
    maxHeight?: number
};

export function SectionText({textArray, maxHeight}: SectionTextProps) {
    return (
        <div className="rounded-0 border border-top-0 overflow-hidden">
            {textArray.length > 0 ? (
                <div className='vertical-scroll-wrapper' style={{ maxHeight: maxHeight ? `${maxHeight}px` : '268px' }}>
                    <div className="py-2 px-4">
                        {textArray.map((textItem, index) => <p className='mb-0' key={index}>{textItem}</p>)}
                    </div>
                </div>
            ) : <div className="py-2 px-4">No data</div> }
        </div>
    )
}

export default SectionText
