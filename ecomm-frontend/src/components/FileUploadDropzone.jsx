import { useRef, useState } from "react";

export default function FileUploadDropzone({ onFile, accept=".csv" }) {
  const [drag, setDrag] = useState(false);
  const inputRef = useRef(null);

  const handle = (files) => {
    const file = files?.[0];
    if (file) onFile(file);
  };

  return (
    <div
      onDragOver={(e)=>{e.preventDefault(); setDrag(true);}}
      onDragLeave={()=>setDrag(false)}
      onDrop={(e)=>{e.preventDefault(); setDrag(false); handle(e.dataTransfer.files);}}
      className={`card p-6 text-center cursor-pointer ${drag ? "ring-2 ring-brand-500/60" : ""}`}
      onClick={()=>inputRef.current?.click()}
    >
      <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={(e)=>handle(e.target.files)} />
      <p className="text-sm text-gray-600">Drop CSV here or click to browse.</p>
    </div>
  );
}
