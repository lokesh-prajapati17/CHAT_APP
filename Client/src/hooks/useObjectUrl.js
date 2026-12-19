import { useEffect, useMemo } from "react";

/** A URL for previewing a picked file; undefined without one. */
export default function useObjectUrl(file) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : undefined), [file]);
  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);
  return url;
}
