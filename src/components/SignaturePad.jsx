import React, { useRef } from 'react';
import SignatureCanvas from 'react-signature-canvas';

export default function SignaturePad({ onChange }) {
  const ref = useRef(null);
  return (
    <div className="signature-wrap">
      <SignatureCanvas
        ref={ref}
        penColor="#111"
        canvasProps={{
          width: 1200,
          height: 460,
          className: 'signature-canvas',
          'aria-label': 'လက်မှတ်ထိုးရန်',
        }}
        onEnd={() => onChange(ref.current?.isEmpty() ? null : ref.current?.getTrimmedCanvas().toDataURL('image/png'))}
      />
      <div className="sig-actions">
        <button type="button" className="btn secondary" onClick={() => { ref.current?.clear(); onChange(null); }}>
          Clear / ပြန်ဖျက်
        </button>
      </div>
    </div>
  );
}
