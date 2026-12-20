import { useCallback, useState } from "react";

const CLOSED = { value: null, open: false };

/**
 * State of a dialog or menu about one `value`. The value stays after `close`, so the
 * content is still there while it animates out, until `onExited`.
 */
export default function useOverlay() {
  const [{ value, open }, setState] = useState(CLOSED);

  const show = useCallback((next) => setState({ value: next, open: true }), []);
  const close = useCallback(
    () => setState((prev) => ({ ...prev, open: false })),
    [],
  );
  // It may have been opened again in the meantime
  const onExited = useCallback(
    () => setState((prev) => (prev.open ? prev : CLOSED)),
    [],
  );

  return { value, show, props: { open, onClose: close, onExited } };
}
